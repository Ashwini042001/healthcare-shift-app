import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  scalar DateTime

  enum UserRole {
    MANAGER
    CARE_WORKER
  }

  enum ShiftStatus {
    CLOCKED_IN
    CLOCKED_OUT
  }

  type User {
    id: ID!
    auth0Id: String!
    email: String!
    name: String!
    role: UserRole!
    organizationId: String
    organization: Organization
    isActive: Boolean!
    shifts: [Shift!]!
    managedOrgs: [Organization!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Organization {
    id: ID!
    name: String!
    address: String
    description: String
    isActive: Boolean!
    users: [User!]!
    managers: [User!]!
    locations: [Location!]!
    shifts: [Shift!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Location {
    id: ID!
    name: String!
    latitude: Float!
    longitude: Float!
    radiusMeters: Int!
    organizationId: String!
    organization: Organization!
    isActive: Boolean!
    shifts: [Shift!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Shift {
    id: ID!
    userId: String!
    user: User!
    organizationId: String!
    organization: Organization!
    locationId: String!
    location: Location!
    status: ShiftStatus!
    clockInTime: DateTime!
    clockInLat: Float
    clockInLng: Float
    clockInAddress: String
    clockOutTime: DateTime
    clockOutLat: Float
    clockOutLng: Float
    clockOutAddress: String
    totalHours: Float
    notes: [Note!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Note {
    id: ID!
    content: String!
    userId: String!
    user: User!
    shiftId: String!
    shift: Shift!
    type: String!
    createdAt: DateTime!
  }

  type DashboardStats {
    totalActiveShifts: Int!
    avgDailyHours: Float!
    dailyClockIns: Int!
    weeklyHoursByStaff: [StaffWeeklyHours!]!
  }

  type StaffWeeklyHours {
    userId: String!
    userName: String!
    totalHours: Float!
  }

  type LocationValidation {
    isValid: Boolean!
    distance: Float!
    message: String!
  }

  input CreateUserInput {
    auth0Id: String!
    email: String!
    name: String!
    role: UserRole
    organizationId: String
  }

  input UpdateUserInput {
    name: String
    role: UserRole
    organizationId: String
    isActive: Boolean
  }

  input CreateOrganizationInput {
    name: String!
    address: String
    description: String
  }

  input UpdateOrganizationInput {
    name: String
    address: String
    description: String
    isActive: Boolean
  }

  input CreateLocationInput {
    name: String!
    latitude: Float!
    longitude: Float!
    radiusMeters: Int
    organizationId: String!
  }

  input UpdateLocationInput {
    name: String
    latitude: Float
    longitude: Float
    radiusMeters: Int
    isActive: Boolean
  }

  input ClockInInput {
    locationId: String!
    latitude: Float!
    longitude: Float!
    address: String
    note: String
  }

  input ClockOutInput {
    latitude: Float!
    longitude: Float!
    address: String
    note: String
  }

  input ValidateLocationInput {
    locationId: String!
    latitude: Float!
    longitude: Float!
  }

  type Query {
    # User queries
    me: User
    users: [User!]!
    user(id: ID!): User

    # Organization queries
    organizations: [Organization!]!
    organization(id: ID!): Organization

    # Location queries
    locations: [Location!]!
    location(id: ID!): Location
    validateLocation(input: ValidateLocationInput!): LocationValidation!

    # Shift queries
    shifts: [Shift!]!
    shift(id: ID!): Shift
    myShifts: [Shift!]!
    activeShifts: [Shift!]!
    currentShift: Shift

    # Analytics queries
    dashboardStats(organizationId: String!): DashboardStats!
  }

  type Mutation {
    # User mutations
    createUser(input: CreateUserInput!): User!
    updateUser(id: ID!, input: UpdateUserInput!): User!
    deleteUser(id: ID!): Boolean!

    # Organization mutations
    createOrganization(input: CreateOrganizationInput!): Organization!
    updateOrganization(id: ID!, input: UpdateOrganizationInput!): Organization!
    deleteOrganization(id: ID!): Boolean!

    # Location mutations
    createLocation(input: CreateLocationInput!): Location!
    updateLocation(id: ID!, input: UpdateLocationInput!): Location!
    deleteLocation(id: ID!): Boolean!

    # Shift mutations
    clockIn(input: ClockInInput!): Shift!
    clockOut(input: ClockOutInput!): Shift!

    # Note mutations
    addNote(shiftId: ID!, content: String!, type: String): Note!
  }
`;
