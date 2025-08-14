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

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

export const shiftResolvers = {
  Query: {
    shifts: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (currentUser?.role !== 'MANAGER') {
        throw new Error('Manager access required');
      }

      return await prisma.shift.findMany({
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    },

    shift: async (_: any, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      return await prisma.shift.findUnique({
        where: { id },
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
      });
    },

    myShifts: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (!currentUser) {
        throw new Error('User not found');
      }

      return await prisma.shift.findMany({
        where: { userId: currentUser.id },
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    },

    activeShifts: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (currentUser?.role !== 'MANAGER') {
        throw new Error('Manager access required');
      }

      return await prisma.shift.findMany({
        where: { status: 'CLOCKED_IN' },
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
        orderBy: { clockInTime: 'desc' },
      });
    },

    currentShift: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (!currentUser) {
        throw new Error('User not found');
      }

      return await prisma.shift.findFirst({
        where: {
          userId: currentUser.id,
          status: 'CLOCKED_IN',
        },
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
      });
    },

    validateLocation: async (
      _: any,
      { input }: { input: any },
      context: Context
    ) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const location = await prisma.location.findUnique({
        where: { id: input.locationId },
      });

      if (!location) {
        throw new Error('Location not found');
      }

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
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
        include: { organization: true },
      });

      if (!currentUser) {
        throw new Error('User not found');
      }

      // Check if user already has an active shift
      const existingShift = await prisma.shift.findFirst({
        where: {
          userId: currentUser.id,
          status: 'CLOCKED_IN',
        },
      });

      if (existingShift) {
        throw new Error('You are already clocked in');
      }

      // Validate location
      const location = await prisma.location.findUnique({
        where: { id: input.locationId },
      });

      if (!location) {
        throw new Error('Location not found');
      }

      const distance = calculateDistance(
        input.latitude,
        input.longitude,
        location.latitude,
        location.longitude
      );

      if (distance > location.radiusMeters) {
        throw new Error(
          `You must be within ${location.radiusMeters}m of ${location.name} to clock in`
        );
      }

      // Create the shift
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
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
      });

      // Add note if provided
      if (input.note) {
        await prisma.note.create({
          data: {
            content: input.note,
            userId: currentUser.id,
            shiftId: shift.id,
            type: 'CLOCK_IN',
          },
        });
      }

      return shift;
    },

    clockOut: async (_: any, { input }: { input: any }, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (!currentUser) {
        throw new Error('User not found');
      }

      // Find active shift
      const activeShift = await prisma.shift.findFirst({
        where: {
          userId: currentUser.id,
          status: 'CLOCKED_IN',
        },
      });

      if (!activeShift) {
        throw new Error('No active shift found');
      }

      const clockOutTime = new Date();
      const totalHours = (clockOutTime.getTime() - activeShift.clockInTime.getTime()) / (1000 * 60 * 60);

      // Update the shift
      const updatedShift = await prisma.shift.update({
        where: { id: activeShift.id },
        data: {
          status: 'CLOCKED_OUT',
          clockOutTime,
          clockOutLat: input.latitude,
          clockOutLng: input.longitude,
          clockOutAddress: input.address,
          totalHours: Math.round(totalHours * 100) / 100, // Round to 2 decimal places
        },
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
      });

      // Add note if provided
      if (input.note) {
        await prisma.note.create({
          data: {
            content: input.note,
            userId: currentUser.id,
            shiftId: updatedShift.id,
            type: 'CLOCK_OUT',
          },
        });
      }

      return updatedShift;
    },

    addNote: async (
      _: any,
      { shiftId, content, type }: { shiftId: string; content: string; type?: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (!currentUser) {
        throw new Error('User not found');
      }

      const shift = await prisma.shift.findUnique({
        where: { id: shiftId },
      });

      if (!shift) {
        throw new Error('Shift not found');
      }

      // Users can only add notes to their own shifts, managers can add notes to any shift
      if (shift.userId !== currentUser.id && currentUser.role !== 'MANAGER') {
        throw new Error('Permission denied');
      }

      return await prisma.note.create({
        data: {
          content,
          userId: currentUser.id,
          shiftId,
          type: type || 'GENERAL',
        },
        include: {
          user: true,
          shift: true,
        },
      });
    },
  },

  Shift: {
    user: async (parent: any) => {
      return await prisma.user.findUnique({
        where: { id: parent.userId },
      });
    },

    organization: async (parent: any) => {
      return await prisma.organization.findUnique({
        where: { id: parent.organizationId },
      });
    },

    location: async (parent: any) => {
      return await prisma.location.findUnique({
        where: { id: parent.locationId },
      });
    },

    notes: async (parent: any) => {
      return await prisma.note.findMany({
        where: { shiftId: parent.id },
        include: {
          user: true,
          shift: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    },
  },
};
