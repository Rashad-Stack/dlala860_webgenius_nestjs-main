import { ActionRequest, ActionContext } from 'adminjs';
import { RoomService } from '../../models/room/room.service.js';

export const createRoomAction = {
  actionType: 'resource' as const,
  icon: 'Plus',
  isVisible: true,
  component: 'CreateRoomForm',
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

        const roomData = {
          name: payload.name as string,
          topic: payload.topic as string,
          description: payload.description as string,
          privacy: payload.privacy as 'PUBLIC' | 'PRIVATE',
          roomType: payload.roomType as
            | 'SOLO_STUDY'
            | 'OPEN_STUDY'
            | 'GROUP_STUDY'
            | 'POMODORO',
          capacity: parseInt(payload.capacity as string),
          focusMinutes: parseInt(payload.focusMinutes as string),
          breakMinutes: parseInt(payload.breakMinutes as string),
          thumbnailUrl: payload.thumbnailUrl as string,
          accessCode: payload.accessCode as string,
          isFeatured: payload.isFeatured === 'true',
        };

        const roomService = global.roomService as RoomService;

        const result = await roomService.create(
          roomData,
          payload.creatorId as string,
        );

        if (!result) {
          return {
            notice: {
              message: 'Failed to create room',
              type: 'error',
            },
          };
        }

        return {
          notice: {
            message: 'Room created successfully!',
            type: 'success',
          },
          redirectUrl: context.h.resourceUrl({
            resourceId: 'Room',
          }),
        };
      } catch (error) {
        return {
          notice: {
            message: `Failed to create room: ${(error as Error).message}`,
            type: 'error',
          },
        };
      }
    }

    return {};
  },
};
