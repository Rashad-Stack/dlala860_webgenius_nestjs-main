import { ResourceWithOptions } from 'adminjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { PlanService } from '../models/subscription/plan.service.js';
import { userResources } from './resources/user.resources.js';
import { SubscriptionPlanResource } from './resources/subscriptionPlan.resources.js';
import { roomResources } from './resources/room.resources.js';
// import { leaderboardSnapshotResource } from './resources/leaderboardSnapshot.resources.js';
import { RoomService } from '../models/room/room.service.js';
import { achievementSnapshotResource } from './resources/achievement.resources.js';

const buildAdminResources = (
  prisma: PrismaService,
  planService: PlanService,
  roomService: RoomService,
): ResourceWithOptions[] => {
  global.planService = planService;
  global.roomService = roomService;

  try {
    return [
      userResources(prisma),
      SubscriptionPlanResource(prisma, { planService }),
      roomResources(prisma),
      // leaderboardSnapshotResource(prisma),
      achievementSnapshotResource(prisma),
    ];
  } catch (error) {
    console.error('Failed to build admin resources:', error);
    return [];
  }
};

export default buildAdminResources;
