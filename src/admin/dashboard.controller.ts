import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('admin/api/dashboard')
export class DashboardController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getDashboard() {
    const [
      userCount,
      activePrograms,
      monthlyRevenue,
      recentUsers,
      upcomingSessions,
    ] = await Promise.all([
      this.prisma.user.count({
        where: { deletedAt: null, accountStatus: 'ACTIVE' },
      }),
      this.prisma.room.count({
        where: { isDeleted: false },
      }),
      this.prisma.paymentTransaction.aggregate({
        where: {
          status: 'SUCCESS',
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
        _sum: { amount: true },
      }),
      this.prisma.user.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          accountStatus: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      this.prisma.room.findMany({
        where: { isDeleted: false },
        select: {
          id: true,
          name: true,
          creator: { select: { name: true } },
          createdAt: true,
          privacy: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const totalSubscriptions = await this.prisma.userSubscription.count({
      where: { status: 'ACTIVE' },
    });

    const conversionRate =
      userCount > 0 ? (totalSubscriptions / userCount) * 100 : 0;

    return {
      message:
        'Welcome back to your command center for The Virtual Study Hall.',
      userCount,
      activePrograms,
      monthlyRevenue: Number(monthlyRevenue._sum.amount || 0),
      conversionRate: Number(conversionRate.toFixed(1)),
      newLeads: await this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      recentUsers: recentUsers.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        joinedAt: user.createdAt.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        status:
          user.accountStatus === 'ACTIVE'
            ? 'Active'
            : user.accountStatus === 'SUSPENDED'
              ? 'Suspended'
              : 'Deactivated',
      })),
      upcomingSessions: upcomingSessions.map((room) => ({
        id: room.id,
        title: room.name,
        instructor: room.creator.name,
        startTime:
          room.createdAt.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }) +
          ' • ' +
          room.createdAt.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          }),
        status: room.privacy === 'PUBLIC' ? 'Scheduled' : 'Private',
      })),
    };
  }
}
