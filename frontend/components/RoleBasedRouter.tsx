'use client';

import React from 'react';
import { useQuery } from '@apollo/client';
import { Spin, Alert } from 'antd';
import { useRouter } from 'next/navigation';
import { GET_ME } from '@/lib/graphql-operations';

interface User {
  id: string;
  auth0Id: string;
  email: string;
  name: string;
  role: 'MANAGER' | 'CARE_WORKER';
  organizationId?: string;
  organization?: {
    id: string;
    name: string;
  };
  isActive: boolean;
}

interface RoleBasedRouterProps {
  children: React.ReactNode;
}

export const RoleBasedRouter: React.FC<RoleBasedRouterProps> = ({ children }) => {
  const router = useRouter();
  const { data, loading, error } = useQuery(GET_ME);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    console.error('GraphQL error in RoleBasedRouter:', error);
    // Check if it's an authentication error
    if (error.message.includes('Authentication required') || error.message.includes('Unauthorized')) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <Alert
            message="Authentication Required"
            description="Please log in to access this page."
            type="warning"
            showIcon
            action={
              <a href="/api/auth/login" className="text-blue-600 hover:underline">
                Login
              </a>
            }
          />
        </div>
      );
    }
    
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Alert
          message="Error Loading User"
          description="There was an error loading your user information. Please try logging out and back in."
          type="error"
          showIcon
        />
      </div>
    );
  }

  const user: User = data?.me;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Alert
          message="User Not Found"
          description="Your user account could not be found. Please contact support."
          type="error"
          showIcon
        />
      </div>
    );
  }

  // Role-based routing logic
  React.useEffect(() => {
    const currentPath = window.location.pathname;
    
    if (user.role === 'MANAGER') {
      if (currentPath === '/dashboard') {
        router.push('/manager');
      }
    } else if (user.role === 'CARE_WORKER') {
      if (currentPath === '/manager') {
        router.push('/dashboard');
      }
    }
  }, [user.role, router]);

  return <>{children}</>;
};
