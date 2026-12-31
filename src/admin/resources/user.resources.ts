import { getModelByName } from '@adminjs/prisma';
import type { DMMF } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service.js';
import Components from '../../view/components/index.js';

export const userResources = (prisma: PrismaService) => ({
  resource: {
    model: getModelByName('User') as DMMF.Model,
    client: prisma,
  },
  options: {
    navigation: { name: null, icon: 'User' },
    actions: {
      new: { isVisible: false },
      edit: { isVisible: true },
    },
    listProperties: ['name', 'email', 'username', 'role', 'accountStatus'],
    showProperties: [
      'avatarUrl',
      'id',
      'name',
      'email',
      'username',
      'role',
      'accountStatus',
      'dateOfBirth',
      'country',
      'countryFlag',
      'studyField',
      'bio',
      'timezone',
      'language',
      'isVerified',
      'createdAt',
      'updatedAt',
    ],
    sort: {
      sortBy: 'createdAt',
      direction: 'desc' as const,
    },
    properties: {
      passwordHash: { isVisible: false },
      name: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      email: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      username: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      role: {
        isVisible: { show: true, list: true, filter: true, edit: true },
      },
      accountStatus: {
        isVisible: { show: true, list: true, filter: true, edit: true },
      },
      dateOfBirth: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      country: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      countryFlag: {
        label: 'Flag',
        isVisible: { show: true, list: true, filter: true, edit: false },
        components: {
          show: Components.FlagShow,
        },
      },
      studyField: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      avatarUrl: {
        label: 'Avatar',
        isVisible: { show: true, list: true, filter: true, edit: false },
        components: {
          show: Components.AvatarShow,
        },
      },
      bio: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      timezone: {
        isVisible: { list: true, filter: true, edit: false },
      },
      language: {
        isVisible: { show: true, list: true, filter: true, edit: false },
      },
      stripeCustomerId: { isVisible: false },
      lastSeenAt: { isVisible: false },
      lastActiveAt: {
        isVisible: { show: true, list: true, filter: false, edit: false },
      },
      deletedAt: {
        isVisible: { list: true, filter: true, edit: false },
      },
    },
    translations: {
      en: {
        resources: {
          User: {
            name: 'Users & Access',
            actions: {
              new: 'Add New User',
              edit: 'Modify User',
              list: 'All Users',
            },
          },
        },
        properties: {
          name: 'Full Name',
        },
      },
    },
  },
});
