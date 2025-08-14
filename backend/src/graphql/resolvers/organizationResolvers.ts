import { PrismaClient } from '@prisma/client';
import { Context } from '../../types';

const prisma = new PrismaClient();

export const organizationResolvers = {
  Query: {
    organizations: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      return await prisma.organization.findMany({
        include: {
          users: true,
          managers: true,
          locations: true,
          shifts: true,
        },
      });
    },

    organization: async (_: any, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      return await prisma.organization.findUnique({
        where: { id },
        include: {
          users: true,
          managers: true,
          locations: true,
          shifts: true,
        },
      });
    },

    locations: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
        include: { organization: true },
      });

      if (!currentUser?.organizationId) {
        return [];
      }

      return await prisma.location.findMany({
        where: { organizationId: currentUser.organizationId },
        include: {
          organization: true,
          shifts: true,
        },
      });
    },

    location: async (_: any, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      return await prisma.location.findUnique({
        where: { id },
        include: {
          organization: true,
          shifts: true,
        },
      });
    },
  },

  Mutation: {
    createOrganization: async (
      _: any,
      { input }: { input: any },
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

      return await prisma.organization.create({
        data: {
          name: input.name,
          address: input.address,
          description: input.description,
          managers: {
            connect: { id: currentUser.id },
          },
        },
        include: {
          users: true,
          managers: true,
          locations: true,
          shifts: true,
        },
      });
    },

    updateOrganization: async (
      _: any,
      { id, input }: { id: string; input: any },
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

      return await prisma.organization.update({
        where: { id },
        data: input,
        include: {
          users: true,
          managers: true,
          locations: true,
          shifts: true,
        },
      });
    },

    deleteOrganization: async (
      _: any,
      { id }: { id: string },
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

      await prisma.organization.delete({
        where: { id },
      });

      return true;
    },

    createLocation: async (
      _: any,
      { input }: { input: any },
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

      return await prisma.location.create({
        data: {
          name: input.name,
          latitude: input.latitude,
          longitude: input.longitude,
          radiusMeters: input.radiusMeters || 2000,
          organizationId: input.organizationId,
        },
        include: {
          organization: true,
          shifts: true,
        },
      });
    },

    updateLocation: async (
      _: any,
      { id, input }: { id: string; input: any },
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

      return await prisma.location.update({
        where: { id },
        data: input,
        include: {
          organization: true,
          shifts: true,
        },
      });
    },

    deleteLocation: async (
      _: any,
      { id }: { id: string },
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

      await prisma.location.delete({
        where: { id },
      });

      return true;
    },
  },

  Organization: {
    users: async (parent: any) => {
      return await prisma.user.findMany({
        where: { organizationId: parent.id },
      });
    },

    managers: async (parent: any) => {
      return await prisma.user.findMany({
        where: {
          managedOrgs: {
            some: { id: parent.id },
          },
        },
      });
    },

    locations: async (parent: any) => {
      return await prisma.location.findMany({
        where: { organizationId: parent.id },
      });
    },

    shifts: async (parent: any) => {
      return await prisma.shift.findMany({
        where: { organizationId: parent.id },
        include: {
          user: true,
          location: true,
          notes: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    },
  },

  Location: {
    organization: async (parent: any) => {
      return await prisma.organization.findUnique({
        where: { id: parent.organizationId },
      });
    },

    shifts: async (parent: any) => {
      return await prisma.shift.findMany({
        where: { locationId: parent.id },
        include: {
          user: true,
          organization: true,
          notes: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    },
  },
};
