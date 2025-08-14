import { DateTimeResolver } from 'graphql-scalars';
import { userResolvers } from './userResolvers';
import { shiftResolvers } from './shiftResolvers';
import { organizationResolvers } from './organizationResolvers';
import { analyticsResolvers } from './analyticsResolvers';

export const resolvers = {
  DateTime: DateTimeResolver,
  
  Query: {
    ...userResolvers.Query,
    ...shiftResolvers.Query,
    ...organizationResolvers.Query,
    ...analyticsResolvers.Query,
  },
  
  Mutation: {
    ...userResolvers.Mutation,
    ...shiftResolvers.Mutation,
    ...organizationResolvers.Mutation,
  },

  User: userResolvers.User,
  Shift: shiftResolvers.Shift,
  Organization: organizationResolvers.Organization,
  Location: organizationResolvers.Location,
};
