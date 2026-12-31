import { getModelByName } from '@adminjs/prisma';
import { DMMF } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service.js';
import { createPlanAction } from '../../admin/actions/create-plan.action.js';
import { PlanService } from '../../models/subscription/plan.service.js';
import { ActionContext, ActionRequest } from 'adminjs';

export const SubscriptionPlanResource = (
  prisma: PrismaService,
  global: { planService: PlanService },
) => ({
  resource: {
    model: getModelByName('SubscriptionPlan') as DMMF.Model,
    client: prisma,
  },
  options: {
    navigation: { name: null, icon: 'DollarSign' },
    actions: {
      new: createPlanAction,
      edit: {
        before: async (request: ActionRequest, context: ActionContext) => {
          // Convert features array to string when loading edit form
          if (request.method === 'get' && context.record?.params?.features) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            const features = context.record.params.features;
            if (Array.isArray(features)) {
              // Modify the request params to show as string
              request.payload = request.payload || {};
              request.payload.features = features.join(', ');
            }
          }

          // On POST request (saving), convert string to array
          if (request.method === 'post' && request.payload?.features) {
            if (typeof request.payload.features === 'string') {
              request.payload.features = request.payload.features
                .split(',')
                .map((f: string) => f.trim());
            }

            if (context.record) {
              const planService = global.planService;
              const recordId = context.record.id();

              // Update Stripe prices if price changed
              if (request.payload?.price) {
                const oldPrice = parseFloat(
                  context.record.params.price as string,
                );
                const newPrice = parseFloat(request.payload.price as string);

                if (oldPrice !== newPrice) {
                  await planService.updatePlanPrices(recordId, newPrice);
                }
              }

              // Update Stripe product if title, subtitle, or features changed
              if (
                request.payload?.title ||
                request.payload?.subtitle ||
                request.payload?.features
              ) {
                await planService.updateStripeProduct(recordId, {
                  title: request.payload.title as string,
                  subtitle: request.payload.subtitle as string,
                  features: request.payload.features as string[],
                });
              }
            }
          }

          return request;
        },
      },

      delete: {
        before: async (request: ActionRequest, context: ActionContext) => {
          if (context.record) {
            const planService = global.planService;
            const recordId = context.record.id();
            await planService.deletePlanFromStripe(recordId);
          }
          return request;
        },
      },
    },
    properties: {
      features: {
        isVisible: { list: false, show: true, edit: true, filter: false },
      },
      stripePriceIdMonth: {
        isVisible: false,
      },
      stripePriceIdYear: {
        isVisible: false,
      },
    },
  },
});
