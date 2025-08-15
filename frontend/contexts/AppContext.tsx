'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { useUser } from '@auth0/nextjs-auth0/client';

// Types
export interface User {
  id: string;
  auth0Id: string;
  email: string;
  name: string;
  role: 'MANAGER' | 'CARE_WORKER';
  organizationId?: string;
  isActive: boolean;
  token?: string; // Access token from Auth0
}

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface AppState {
  user: User | null;
  currentLocation: Location | null;
  isLocationLoading: boolean;
  locationError: string | null;
  isOnline: boolean;
  notifications: string[];
}

// Action types
export type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_LOCATION'; payload: Location | null }
  | { type: 'SET_LOCATION_LOADING'; payload: boolean }
  | { type: 'SET_LOCATION_ERROR'; payload: string | null }
  | { type: 'SET_ONLINE'; payload: boolean }
  | { type: 'ADD_NOTIFICATION'; payload: string }
  | { type: 'REMOVE_NOTIFICATION'; payload: string };

// Initial state
const initialState: AppState = {
  user: null,
  currentLocation: null,
  isLocationLoading: false,
  locationError: null,
  isOnline: true,
  notifications: [],
};

// Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_LOCATION':
      return { ...state, currentLocation: action.payload, isLocationLoading: false };
    case 'SET_LOCATION_LOADING':
      return { ...state, isLocationLoading: action.payload };
    case 'SET_LOCATION_ERROR':
      return { ...state, locationError: action.payload, isLocationLoading: false };
    case 'SET_ONLINE':
      return { ...state, isOnline: action.payload };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [...state.notifications, action.payload] };
    case 'REMOVE_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n !== action.payload) };
    default:
      return state;
  }
};

// Context
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  getCurrentLocation: () => void;
  addNotification: (message: string) => void;
  removeNotification: (message: string) => void;
} | null>(null);

// Provider
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { user: auth0User } = useUser();

  // Get current location
  const getCurrentLocation = () => {
    dispatch({ type: 'SET_LOCATION_LOADING', payload: true });
    dispatch({ type: 'SET_LOCATION_ERROR', payload: null });

    if (!navigator.geolocation) {
      dispatch({
        type: 'SET_LOCATION',
        payload: { latitude: 12.9716, longitude: 77.5946 }, // fallback location (Bangalore)
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };
        dispatch({ type: 'SET_LOCATION', payload: location });
      },
      (error) => {
        console.warn('Geolocation error:', error);
        dispatch({
          type: 'SET_LOCATION',
          payload: { latitude: 12.9716, longitude: 77.5946 }, // fallback
        });
        dispatch({ type: 'SET_LOCATION_ERROR', payload: error.message });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Notifications
  const addNotification = (message: string) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: message });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: message });
    }, 5000);
  };
  const removeNotification = (message: string) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: message });
  };

  // Online/offline monitoring
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'SET_ONLINE', payload: true });
    const handleOffline = () => dispatch({ type: 'SET_ONLINE', payload: false });
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update user from Auth0 user data
  useEffect(() => {
    if (auth0User) {
      const userData: User = {
        id: auth0User.sub || '',
        auth0Id: auth0User.sub || '',
        email: auth0User.email || '',
        name: auth0User.name || '',
        role: 'CARE_WORKER', // Default role, will be updated from database
        isActive: true,
      };
      dispatch({ type: 'SET_USER', payload: userData });
    } else {
      dispatch({ type: 'SET_USER', payload: null });
    }
  }, [auth0User]);

  // Auto-get location
  useEffect(() => {
    if (auth0User && !state.currentLocation) {
      getCurrentLocation();
    }
  }, [auth0User, state.currentLocation]);

  return (
    <AppContext.Provider
      value={{ state, dispatch, getCurrentLocation, addNotification, removeNotification }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Hook
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
