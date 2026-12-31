import { DMMF } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service.js';
import { getModelByName } from '@adminjs/prisma';
import Components from '../../view/components/index.js';

export const achievementSnapshotResource = (prisma: PrismaService) => ({
  resource: {
    model: getModelByName('Achievement') as DMMF.Model,
    client: prisma,
  },
  options: {
    navigation: { name: null, icon: 'Award' },
    properties: {
      icon: {
        label: 'Icon',
        isVisible: { show: true, list: false, filter: false, edit: true },
        components: {
          show: Components.IconShow,
        },
      },
      // criteria: {
      //   label: 'Criteria',
      //   type: 'string',
      //   isVisible: { show: true, list: false, filter: false, edit: true },
      //   components: {
      //     edit: Components.AchievementCriteriaEdit,
      //   },
      // },
    },
    listProperties: [
      'title',
      'category',
      'goals',
      'tasks',
      'totalMinutes',
      'streakDays',
    ],
    showProperties: [
      'icon',
      'id',
      'title',
      'description',
      'category',
      'badge',
      'goals',
      'tasks',
      'totalMinutes',
      'streakDays',
    ],
    actions: {
      new: { isVisible: true },
      edit: { isVisible: true },
    },
  },
});
