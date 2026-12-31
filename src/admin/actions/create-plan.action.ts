import { ActionRequest, ActionContext } from 'adminjs';
import { PlanService } from '../../models/subscription/plan.service.js';

export const createPlanAction = {
  actionType: 'resource' as const,
  icon: 'Plus',
  isVisible: true,
  component: 'CreatePlanForm',
  handler: async (request: ActionRequest, context: ActionContext) => {
    const { method } = request;

    if (method === 'post') {
      if (!request.payload) {
        return {
          notice: {
            message: 'No data provided',
            type: 'error',
          },
        };
      }

      try {
        const payload = request.payload;
        const planData = {
          code: payload.code as string,
          title: payload.title as string,
          subtitle: payload.subtitle as string,
          price: parseFloat(payload.price as string),
          period: payload.period as string,
          badge: payload.badge as string,
          second_badge: payload.second_badge as string,
          features: payload.features
            ? (payload.features as string).split(',').map((f) => f.trim())
            : [],
          buttonText: payload.buttonText as string,
          isActive: payload.isActive === 'true',
        };

        const planService = global.planService as PlanService;
        await planService.createPlan(planData);

        return {
          notice: {
            message: 'Plan created successfully!',
            type: 'success',
          },
          redirectUrl: context.h.resourceUrl({
            resourceId: 'SubscriptionPlan',
          }),
        };
      } catch (error) {
        return {
          notice: {
            message: `Failed to create plan: ${(error as Error).message}`,
            type: 'error',
          },
        };
      }
    }

    return {};
  },
};
