import { gql } from '@apollo/client';

// User Operations
export const GET_ME = gql`
  query GetMe {
    me {
      id
      auth0Id
      email
      name
      role
      organizationId
      organization {
        id
        name
      }
      isActive
    }
  }
`;

// Queries
export const GET_LOCATIONS = gql`
  query GetLocations {
    locations {
      id
      name
      latitude
      longitude
      radiusMeters
      organizationId
      organization {
        name
      }
      isActive
    }
  }
`;

export const GET_CURRENT_SHIFT = gql`
  query GetCurrentShift {
    currentShift {
      id
      status
      clockInTime
      clockInLat
      clockInLng
      clockInAddress
      totalHours
      location {
        id
        name
      }
      organization {
        name
      }
    }
  }
`;

export const GET_MY_SHIFTS = gql`
  query GetMyShifts {
    myShifts {
      id
      status
      clockInTime
      clockOutTime
      totalHours
      clockInAddress
      clockOutAddress
      location {
        id
        name
      }
      organization {
        name
      }
      notes {
        id
        content
        type
        createdAt
      }
    }
  }
`;

export const VALIDATE_LOCATION = gql`
  query ValidateLocation($input: ValidateLocationInput!) {
    validateLocation(input: $input) {
      isValid
      distance
      message
    }
  }
`;

// Mutations
export const CLOCK_IN = gql`
  mutation ClockIn($input: ClockInInput!) {
    clockIn(input: $input) {
      id
      status
      clockInTime
      clockInLat
      clockInLng
      clockInAddress
      location {
        id
        name
      }
      organization {
        name
      }
    }
  }
`;

export const CLOCK_OUT = gql`
  mutation ClockOut($input: ClockOutInput!) {
    clockOut(input: $input) {
      id
      status
      clockOutTime
      clockOutLat
      clockOutLng
      clockOutAddress
      totalHours
      location {
        id
        name
      }
      organization {
        name
      }
    }
  }
`;

// Manager Operations
export const GET_ACTIVE_SHIFTS = gql`
  query GetActiveShifts {
    activeShifts {
      id
      status
      clockInTime
      clockInLat
      clockInLng
      clockInAddress
      user {
        id
        name
        email
        role
      }
      location {
        id
        name
      }
      organization {
        name
      }
    }
  }
`;

export const GET_ALL_SHIFTS = gql`
  query GetAllShifts {
    shifts {
      id
      status
      clockInTime
      clockOutTime
      clockInLat
      clockInLng
      clockInAddress
      clockOutAddress
      totalHours
      user {
        id
        name
        email
        role
      }
      location {
        id
        name
      }
      organization {
        name
      }
      notes {
        id
        content
        type
        createdAt
        user {
          name
        }
      }
    }
  }
`;

export const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats($organizationId: String!) {
    dashboardStats(organizationId: $organizationId) {
      totalActiveShifts
      avgDailyHours
      dailyClockIns
      weeklyHoursByStaff {
        userId
        userName
        totalHours
      }
    }
  }
`;

// Location Management
export const CREATE_LOCATION = gql`
  mutation CreateLocation($input: CreateLocationInput!) {
    createLocation(input: $input) {
      id
      name
      latitude
      longitude
      radiusMeters
      organizationId
      organization {
        name
      }
      isActive
    }
  }
`;

export const UPDATE_LOCATION = gql`
  mutation UpdateLocation($id: ID!, $input: UpdateLocationInput!) {
    updateLocation(id: $id, input: $input) {
      id
      name
      latitude
      longitude
      radiusMeters
      organizationId
      organization {
        name
      }
      isActive
    }
  }
`;

export const DELETE_LOCATION = gql`
  mutation DeleteLocation($id: ID!) {
    deleteLocation(id: $id)
  }
`;

export const GET_ORGANIZATIONS = gql`
  query GetOrganizations {
    organizations {
      id
      name
      address
      description
      isActive
      users {
        id
        name
        email
        role
      }
      locations {
        id
        name
        latitude
        longitude
        radiusMeters
        isActive
      }
    }
  }
`;
