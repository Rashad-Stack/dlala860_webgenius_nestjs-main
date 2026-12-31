import {
  AIMessage,
  HumanMessage,
  SystemMessage,
  ToolMessage,
} from '@langchain/core/messages';
import {
  Annotation,
  ConditionalEdgeRouter,
  END,
  GraphNode,
  MemorySaver,
  START,
  StateGraph,
} from '@langchain/langgraph';
import { ChatOpenAI } from '@langchain/openai';
import { Injectable, Logger } from '@nestjs/common';
import { AiCoachToolService } from './ai-coach-tools.service.js';
import { SYSTEM_PROMPT } from './data/system-prompt.js';

@Injectable()
export class AiCoachService {
  private readonly logger = new Logger(AiCoachService.name);
  private readonly model: ChatOpenAI;
  private readonly llmCall: GraphNode<typeof this.MessagesState>;
  private readonly toolNode: GraphNode<typeof this.MessagesState>;
  private readonly checkpointer = new MemorySaver();
  private readonly shouldContinue: ConditionalEdgeRouter<
    typeof this.MessagesState,
    any
  >;

  public readonly MessagesState = Annotation.Root({
    messages: Annotation<any[]>({
      reducer: (x, y) => x.concat(y),
      default: () => [],
    }),
    llmCalls: Annotation<number>({
      reducer: (x, y) => x + y,
      default: () => 0,
    }),
  });

  private readonly toolsByName: Record<string, any>;
  private readonly tools: any[];
  private readonly modelWithTools: any;
  private readonly agent: any;

  constructor(private readonly tool: AiCoachToolService) {
    this.model = new ChatOpenAI({
      model: 'gpt-4',
      temperature: 0, // Keep at 0 for less randomness
      maxTokens: 1024, // Limit response length
      topP: 0.1, // More focused responses
    });
    this.toolsByName = {
      [this.tool._add.name]: this.tool._add,
      [this.tool._multiply.name]: this.tool._multiply,
      [this.tool._divide.name]: this.tool._divide,
      [this.tool._setGoal.name]: this.tool._setGoal,
      [this.tool._createSoloPrivateRoom.name]: this.tool._createSoloPrivateRoom,
      [this.tool._listUserRooms.name]: this.tool._listUserRooms,
      [this.tool._getUserProgress.name]: this.tool._getUserProgress,
      [this.tool._getWeeklyBreakdown.name]: this.tool._getWeeklyBreakdown,
      [this.tool._getStudyTips.name]: this.tool._getStudyTips,
      [this.tool._planSession.name]: this.tool._planSession,
    };
    this.tools = Object.values(this.toolsByName);
    this.modelWithTools = this.model.bindTools(this.tools);
    this.logger.log('AI Coach Service initialized with GPT-4 model');

    this.llmCall = async (state) => {
      const response = await this.modelWithTools.invoke([
        new SystemMessage(SYSTEM_PROMPT),
        ...state.messages,
      ]);
      return {
        messages: [response],
        llmCalls: 1,
      };
    };

    this.toolNode = async (state, config) => {
      const lastMessage = state.messages.at(-1);

      if (!lastMessage || !AIMessage.isInstance(lastMessage)) {
        return { messages: [] };
      }

      const result: ToolMessage[] = [];
      for (const toolCall of lastMessage.tool_calls ?? []) {
        const tool = this.toolsByName[toolCall.name];
        // Always use the real userId, ignore LLM-suggested one
        const fixedArgs = {
          ...toolCall.args,
          userId: config.configurable?.thread_id,
        };
        // Invoke the tool and get the result
        const observation = await tool.invoke(fixedArgs, config);

        // Wrap the result in a ToolMessage with the correct tool_call_id
        result.push(
          new ToolMessage({
            content:
              typeof observation === 'string'
                ? observation
                : JSON.stringify(observation),
            tool_call_id: toolCall.id!,
            name: toolCall.name,
          }),
        );
      }

      return { messages: result };
    };

    this.shouldContinue = (state) => {
      const lastMessage = state.messages.at(-1);

      // Check if it's an AIMessage before accessing tool_calls
      if (!lastMessage || !AIMessage.isInstance(lastMessage)) {
        return END;
      }

      // If the LLM makes a tool call, then perform an action
      if (lastMessage.tool_calls?.length) {
        return 'toolNode';
      }

      // Otherwise, we stop (reply to the user)
      return END;
    };

    // Store the compiled graph
    this.agent = new StateGraph(this.MessagesState)
      .addNode('llmCall', this.llmCall)
      .addNode('toolNode', this.toolNode)
      .addEdge(START, 'llmCall')
      .addConditionalEdges('llmCall', this.shouldContinue, ['toolNode', END])
      .addEdge('toolNode', 'llmCall')
      .compile({ checkpointer: this.checkpointer });
  }

  getToolByName(name: string) {
    return this.toolsByName[name];
  }

  getModelWithTools() {
    return this.modelWithTools;
  }

  async sendMessage(userId: string, message: string) {
    try {
      const result = await this.agent.invoke(
        {
          messages: [new HumanMessage(message)],
          llmCalls: 0,
        },
        { configurable: { thread_id: userId } },
      );

      // Get the last AI message (without tool_calls)
      const aiMessages = result.messages.filter(
        (m) => m.constructor.name === 'AIMessage' && !m.tool_calls?.length,
      );
      const lastAiMessage = aiMessages.at(-1);

      // Also get the last tool message (if any)
      const toolMessages = result.messages.filter(
        (m) => m.constructor.name === 'ToolMessage',
      );
      const lastToolMessage = toolMessages.at(-1);

      // If tool message contains a list (numbered items), prefer it
      // Otherwise, use the AI message
      const toolContent = lastToolMessage?.content ?? '';
      const aiContent = lastAiMessage?.content ?? '';

      // Check if tool message has a list (e.g., "1." or "- ")
      const toolHasList = /^\d+\.|^-\s/m.test(toolContent);

      let response = '';
      if (toolHasList) {
        // Parse and reformat tool content into a human-friendly paragraph
        response = this.formatToolResponse(toolContent);
      } else if (toolContent && aiContent) {
        // If both exist but tool doesn't have a list, use AI response
        response = aiContent;
      } else {
        // Fallback: use whichever is available
        response = aiContent || toolContent;
      }

      // Additional check: If the final response has a list, format it for human-friendliness
      if (/^\d+\.|^-\s/m.test(response)) {
        response = this.formatListResponse(response);
      }

      return {
        message: response.trim(),
      };
    } catch (error) {
      this.logger.error('Error in sendMessage:', error);
      throw error;
    }
  }

  async getConversationHistory(userId: string) {
    try {
      // Get the state snapshot from the agent
      const stateSnapshot = await this.agent.getState({
        configurable: { thread_id: userId },
      });

      // Check if we have a valid state with messages
      if (
        !stateSnapshot?.values?.messages ||
        stateSnapshot.values.messages.length === 0
      ) {
        return {
          messages: [],
          hasHistory: false,
        };
      }

      // Format messages for readability, filtering out tool messages if needed
      const formattedMessages = stateSnapshot.values.messages
        .filter((msg: any) => {
          const msgType = msg.constructor.name;
          // Include only HumanMessage and AIMessage (optionally include ToolMessage)
          return msgType === 'HumanMessage' || msgType === 'AIMessage';
        })
        .map((msg: any) => {
          const msgType = msg.constructor.name;

          // Skip AI messages that are just tool calls (no content)
          if (
            msgType === 'AIMessage' &&
            msg.tool_calls?.length &&
            !msg.content
          ) {
            return null;
          }

          return {
            role: msgType === 'HumanMessage' ? 'user' : 'assistant',
            content:
              typeof msg.content === 'string'
                ? msg.content
                : JSON.stringify(msg.content),
            timestamp:
              msg.additional_kwargs?.timestamp || new Date().toISOString(),
          };
        })
        .filter((msg: any) => msg !== null && msg.content); // Remove null and empty content

      return {
        messages: formattedMessages,
        hasHistory: formattedMessages.length > 0,
      };
    } catch (error) {
      this.logger.error('Error getting conversation history:', error);
      return {
        messages: [],
        hasHistory: false,
        error: 'Failed to retrieve conversation history',
      };
    }
  }

  // New helper method to format tool responses into natural language
  private formatToolResponse(content: string): string {
    try {
      // Remove unwanted prefix
      return content.replace(/^Here's the information:\s*/i, '');
    } catch {
      return content;
    }
  }

  // New helper method to format any list-based responses (e.g., AI asking for details) into natural language
  private formatListResponse(content: string): string {
    const lines = content.split('\n').filter((line) => line.trim());
    const items = lines
      .map((line) => line.replace(/^\d+\.\s*|^-\s*/, '').trim())
      .filter((item) => item);
    if (items.length > 0) {
      // Extract the intro (e.g., the apology or initial statement)
      const intro = items.shift() || 'Sure, I can help you with that.';
      // Reformat the remaining items into a natural sentence
      const questionList = items.join(', and ');
      return `${intro} To get started, could you please tell me: ${questionList}?`;
    }
    return content; // Fallback if no list is found
  }
}
