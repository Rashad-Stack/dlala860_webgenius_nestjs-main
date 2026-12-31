import { ActionRequest, ActionResponse, ActionContext } from 'adminjs';
import { PlanService } from '../../models/subscription/plan.service.js';

export const editPlanAction = {
  actionType: 'record' as const,
  icon: 'Edit',
  isVisible: true,
  component: undefined,
  handler: async (
    request: ActionRequest,
    response: ActionResponse,
    context: ActionContext,
  ) => {
    if (request.method === 'post') {
      const planService = global.planService as PlanService;
      const recordId = context.record?.id();

      if (!recordId || !request.payload) {
        return { notice: { message: 'Invalid request', type: 'error' } };
      }

      try {
        const payload = request.payload;
        await planService.updatePlan(recordId, {
          code: payload.code as string,
          title: payload.title as string,
          subtitle: payload.subtitle as string,
          price: parseFloat(payload.price as string),
          period: payload.period as string,
          badge: payload.badge as string,
          features: payload.features
            ? (payload.features as string).split(',').map((f) => f.trim())
            : [],
          buttonText: payload.buttonText as string,
          isActive: Boolean(payload.isActive),
        });

        return {
          notice: {
            message: 'Plan updated in DB and Stripe!',
            type: 'success',
          },
          redirectUrl: context.h.resourceUrl({
            resourceId: 'SubscriptionPlan',
          }),
        };
      } catch (error) {
        return {
          notice: {
            message: `Failed: ${(error as Error).message}`,
            type: 'error',
          },
        };
      }
    }

    // For GET requests, return the record
    return { record: context.record?.toJSON() };
  },
};
