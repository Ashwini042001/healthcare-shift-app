import { PrismaClient } from '@prisma/client';
import { Context } from '../../types';

const prisma = new PrismaClient();

export const analyticsResolvers = {
  Query: {
    dashboardStats: async (
      _: any,
      { organizationId }: { organizationId: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (currentUser?.role !== 'MANAGER') {
        throw new Error('Manager access required');
      }

      // Get total active shifts
      const totalActiveShifts = await prisma.shift.count({
        where: {
          organizationId,
          status: 'CLOCKED_IN',
        },
      });

      // Get daily clock-ins for today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const dailyClockIns = await prisma.shift.count({
        where: {
          organizationId,
          clockInTime: {
            gte: today,
            lt: tomorrow,
          },
        },
      });

      // Get average daily hours for the past week
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const recentShifts = await prisma.shift.findMany({
        where: {
          organizationId,
          clockInTime: {
            gte: weekAgo,
          },
          status: 'CLOCKED_OUT',
          totalHours: {
            not: null,
          },
        },
      });

      const avgDailyHours = recentShifts.length > 0 
        ? recentShifts.reduce((sum, shift) => sum + (shift.totalHours || 0), 0) / recentShifts.length
        : 0;

      // Get weekly hours by staff
      const weeklyHoursByStaff = await prisma.shift.groupBy({
        by: ['userId'],
        where: {
          organizationId,
          clockInTime: {
            gte: weekAgo,
          },
          status: 'CLOCKED_OUT',
          totalHours: {
            not: null,
          },
        },
        _sum: {
          totalHours: true,
        },
      });

      // Get user details for staff weekly hours
      const staffWithHours = await Promise.all(
        weeklyHoursByStaff.map(async (record) => {
          const user = await prisma.user.findUnique({
            where: { id: record.userId },
          });
          return {
            userId: record.userId,
            userName: user?.name || 'Unknown',
            totalHours: record._sum.totalHours || 0,
          };
        })
      );

      return {
        totalActiveShifts,
        avgDailyHours: Math.round(avgDailyHours * 100) / 100,
        dailyClockIns,
        weeklyHoursByStaff: staffWithHours,
      };
    },
  },
};
