import { DMMF } from '@prisma/client/runtime/library';
import { PrismaService } from '../../prisma/prisma.service.js';
import { getModelByName } from '@adminjs/prisma';

export const leaderboardSnapshotResource = (prisma: PrismaService) => ({
  resource: {
    model: getModelByName('LeaderboardSnapshot') as DMMF.Model,
    client: prisma,
  },
  options: {
    navigation: { name: null, icon: 'Clipboard' },
    actions: {
      new: { isVisible: false },
      edit: { isVisible: false },
    },
  },
});
