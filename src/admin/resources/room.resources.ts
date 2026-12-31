import { getModelByName } from '@adminjs/prisma';
import type { DMMF } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service.js';
import { createRoomAction } from '../../admin/actions/create-room.action.js';

export const roomResources = (prisma: PrismaService) => ({
  resource: { model: getModelByName('Room') as DMMF.Model, client: prisma },
  options: {
    navigation: { name: null, icon: 'Layers' },
    listProperties: ['name', 'privacy', 'roomType', 'capacity', 'creator'],
    showProperties: [
      'id',
      'name',
      'topic',
      'description',
      'privacy',
      'roomType',
      'capacity',
      'accessCode',
      'thumbnailUrl',
      'isFeatured',
      'focusMinutes',
      'breakMinutes',
      'creator',
      'memberCount',
      'activeMembers',
      'goalCount',
      'memberships',
      'goals',
      'studySessions',
      'createdAt',
      'updatedAt',
    ],
    editProperties: [
      'name',
      'topic',
      'description',
      'privacy',
      'roomType',
      'capacity',
      'accessCode',
      'thumbnailUrl',
      'isFeatured',
    ],
    filterProperties: ['name', 'privacy', 'roomType', 'creator'],
    actions: {
      new: createRoomAction,
    },
    properties: {
      name: {
        isVisible: { list: true, filter: true, show: true, edit: true },
        isRequired: true,
      },
      id: {
        isVisible: {
          list: false,
          filter: false,
          show: true,
          edit: false,
        },
      },
      creatorId: {
        isVisible: {
          show: false,
          list: false,
          filter: true,
          edit: false,
        },
        isRequired: true,
      },
      creator: {
        isVisible: { list: true, filter: false, show: true, edit: false },
      },
      memberCount: {
        isVisible: { show: true, list: false, edit: false },
        type: 'number' as const,
      },
      activeMembers: {
        isVisible: { show: true, list: false, edit: false },
        type: 'number' as const,
      },
      goalCount: {
        isVisible: { show: true, list: false, edit: false },
        type: 'number' as const,
      },
      memberships: {
        isVisible: { show: true, edit: false },
        components: {
          show: 'RelationShow',
        },
      },
      goals: {
        isVisible: { show: true, edit: false },
        components: {
          show: 'RelationShow',
        },
      },
      studySessions: {
        isVisible: { show: true, edit: false },
        components: {
          show: 'RelationShow',
        },
      },
      metadata: {
        isVisible: {
          list: false,
          filter: false,
          show: false,
          edit: false,
        },
      },
      topic: { isRequired: false },
      description: { isRequired: false },
      capacity: { isRequired: false },
      accessCode: { isRequired: false },
      thumbnailUrl: { isRequired: false },
      archivedAt: { isRequired: false },
    },
    translations: {
      en: {
        resources: {
          Room: {
            name: 'Rooms',
          },
        },
        properties: {
          memberCount: 'Total Members',
          activeMembers: 'Active Members',
          goalCount: 'Total Goals',
          memberships: 'Room Members',
          studySessions: 'Recent Study Sessions',
        },
      },
    },
  },
});
