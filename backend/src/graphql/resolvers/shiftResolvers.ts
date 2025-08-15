import { PrismaClient } from '@prisma/client';
import { Context } from '../../types';

const prisma = new PrismaClient();

// Helper function to calculate distance between two coordinates
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lng2 - lng1) * Math.PI / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

export const shiftResolvers = {
  Query: {
    shifts: async () => {
      return prisma.shift.findMany({
        include: { user: true, organization: true, location: true, notes: true },
        orderBy: { createdAt: 'desc' },
      });
    },

    shift: async (_: any, { id }: { id: string }) => {
      return prisma.shift.findUnique({
        where: { id },
        include: { user: true, organization: true, location: true, notes: true },
      });
    },

    myShifts: async (_: any, __: any, context: Context) => {
      if (!context.user) return [];
      const currentUser = await prisma.user.findUnique({ where: { auth0Id: context.user.sub } });
      if (!currentUser) return [];

      return prisma.shift.findMany({
        where: { userId: currentUser.id },
        include: { user: true, organization: true, location: true, notes: true },
        orderBy: { createdAt: 'desc' },
      });
    },

    activeShifts: async () => {
      return prisma.shift.findMany({
        where: { status: 'CLOCKED_IN' },
        include: { user: true, organization: true, location: true, notes: true },
        orderBy: { clockInTime: 'desc' },
      });
    },

    currentShift: async (_: any, __: any, context: Context) => {
      if (!context.user) return null;
      const currentUser = await prisma.user.findUnique({ where: { auth0Id: context.user.sub } });
      if (!currentUser) return null;

      return prisma.shift.findFirst({
        where: { userId: currentUser.id, status: 'CLOCKED_IN' },
        include: { user: true, organization: true, location: true, notes: true },
      });
    },

    validateLocation: async (_: any, { input }: { input: any }) => {
      const location = await prisma.location.findUnique({ where: { id: input.locationId } });
      if (!location) throw new Error('Location not found');

      const distance = calculateDistance(
        input.latitude,
        input.longitude,
        location.latitude,
        location.longitude
      );

      const isValid = distance <= location.radiusMeters;

      return {
        isValid,
        distance,
        message: isValid
          ? 'You are within the allowed area'
          : `You are ${Math.round(distance - location.radiusMeters)}m outside the allowed area`,
      };
    },
  },

  Mutation: {
    clockIn: async (_: any, { input }: { input: any }, context: Context) => {
      if (!context.user) throw new Error('Authentication required');

      const currentUser = await prisma.user.findUnique({ where: { auth0Id: context.user.sub } });
      if (!currentUser) throw new Error('User not found');

      const existingShift = await prisma.shift.findFirst({
        where: { userId: currentUser.id, status: 'CLOCKED_IN' },
      });
      if (existingShift) throw new Error('You are already clocked in');

      const location = await prisma.location.findUnique({ where: { id: input.locationId } });
      if (!location) throw new Error('Location not found');

      const distance = calculateDistance(input.latitude, input.longitude, location.latitude, location.longitude);
      if (distance > location.radiusMeters) {
        throw new Error(`You are ${Math.round(distance - location.radiusMeters)}m outside the allowed area`);
      }

      const shift = await prisma.shift.create({
        data: {
          userId: currentUser.id,
          organizationId: currentUser.organizationId || location.organizationId,
          locationId: input.locationId,
          clockInTime: new Date(),
          clockInLat: input.latitude,
          clockInLng: input.longitude,
          clockInAddress: input.address,
          status: 'CLOCKED_IN',
        },
        include: { user: true, organization: true, location: true, notes: true },
      });

      if (input.note) {
        await prisma.note.create({
          data: { content: input.note, userId: currentUser.id, shiftId: shift.id, type: 'CLOCK_IN' },
        });
      }

      return shift;
    },

    clockOut: async (_: any, { input }: { input: any }, context: Context) => {
      if (!context.user) throw new Error('Authentication required');

      const currentUser = await prisma.user.findUnique({ where: { auth0Id: context.user.sub } });
      if (!currentUser) throw new Error('User not found');

      const activeShift = await prisma.shift.findFirst({
        where: { userId: currentUser.id, status: 'CLOCKED_IN' },
      });
      if (!activeShift) throw new Error('No active shift found');

      const clockOutTime = new Date();
      const totalHours = (clockOutTime.getTime() - activeShift.clockInTime.getTime()) / (1000 * 60 * 60);

      const updatedShift = await prisma.shift.update({
        where: { id: activeShift.id },
        data: {
          status: 'CLOCKED_OUT',
          clockOutTime,
          clockOutLat: input.latitude,
          clockOutLng: input.longitude,
          clockOutAddress: input.address,
          totalHours: Math.round(totalHours * 100) / 100,
        },
        include: { user: true, organization: true, location: true, notes: true },
      });

      if (input.note) {
        await prisma.note.create({
          data: { content: input.note, userId: currentUser.id, shiftId: updatedShift.id, type: 'CLOCK_OUT' },
        });
      }

      return updatedShift;
    },
  },

  Shift: {
    user: async (parent: any) => prisma.user.findUnique({ where: { id: parent.userId } }),
    organization: async (parent: any) => prisma.organization.findUnique({ where: { id: parent.organizationId } }),
    location: async (parent: any) => prisma.location.findUnique({ where: { id: parent.locationId } }),
    notes: async (parent: any) =>
      prisma.note.findMany({
        where: { shiftId: parent.id },
        include: { user: true, shift: true },
        orderBy: { createdAt: 'desc' },
      }),
  },
};
