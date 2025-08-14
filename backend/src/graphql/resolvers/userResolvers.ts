import { PrismaClient } from '@prisma/client';
import { Context } from '../../types';

const prisma = new PrismaClient();

export const userResolvers = {
  Query: {
    me: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }
      
      return await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
        include: {
          organization: true,
          shifts: true,
          managedOrgs: true,
        },
      });
    },

    users: async (_: any, __: any, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      // Only managers can view all users
      const currentUser = await prisma.user.findUnique({
        where: { auth0Id: context.user.sub },
      });

      if (currentUser?.role !== 'MANAGER') {
        throw new Error('Manager access required');
      }

      return await prisma.user.findMany({
        include: {
          organization: true,
          shifts: true,
          managedOrgs: true,
        },
      });
    },

    user: async (_: any, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      return await prisma.user.findUnique({
        where: { id },
        include: {
          organization: true,
          shifts: true,
          managedOrgs: true,
        },
      });
    },
  },

  Mutation: {
    createUser: async (
      _: any,
      { input }: { input: any },
      context: Context
    ) => {
      // This is typically called during Auth0 registration
      return await prisma.user.create({
        data: {
          auth0Id: input.auth0Id,
          email: input.email,
          name: input.name,
          role: input.role || 'CARE_WORKER',
          organizationId: input.organizationId,
        },
        include: {
          organization: true,
          shifts: true,
          managedOrgs: true,
        },
      });
    },

    updateUser: async (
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

      // Users can only update themselves, managers can update anyone
      if (currentUser?.id !== id && currentUser?.role !== 'MANAGER') {
        throw new Error('Permission denied');
      }

      return await prisma.user.update({
        where: { id },
        data: input,
        include: {
          organization: true,
          shifts: true,
          managedOrgs: true,
        },
      });
    },

    deleteUser: async (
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

      await prisma.user.delete({
        where: { id },
      });

      return true;
    },
  },

  User: {
    shifts: async (parent: any) => {
      return await prisma.shift.findMany({
        where: { userId: parent.id },
        include: {
          user: true,
          organization: true,
          location: true,
          notes: true,
        },
      });
    },

    organization: async (parent: any) => {
      if (!parent.organizationId) return null;
      return await prisma.organization.findUnique({
        where: { id: parent.organizationId },
      });
    },

    managedOrgs: async (parent: any) => {
      return await prisma.organization.findMany({
        where: {
          managers: {
            some: { id: parent.id },
          },
        },
      });
    },
  },
};
