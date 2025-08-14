export interface Context {
  user?: {
    sub: string;
    email: string;
    name: string;
    [key: string]: any;
  };
}

export interface User {
  id: string;
  auth0Id: string;
  email: string;
  name: string;
  role: 'MANAGER' | 'CARE_WORKER';
  organizationId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Organization {
  id: string;
  name: string;
  address?: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Location {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  organizationId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Shift {
  id: string;
  userId: string;
  organizationId: string;
  locationId: string;
  status: 'CLOCKED_IN' | 'CLOCKED_OUT';
  clockInTime: Date;
  clockInLat?: number;
  clockInLng?: number;
  clockInAddress?: string;
  clockOutTime?: Date;
  clockOutLat?: number;
  clockOutLng?: number;
  clockOutAddress?: string;
  totalHours?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  id: string;
  content: string;
  userId: string;
  shiftId: string;
  type: string;
  createdAt: Date;
}
