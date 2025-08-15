'use client';

import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { useUser } from '@auth0/nextjs-auth0/client';
import { message } from 'antd';

// HTTP Link
const httpLink = createHttpLink({
  uri: process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:4000/graphql',
});

// Auth Link
const authLink = setContext(async (_, { headers }) => {
  // Get the authentication token from Auth0
  if (typeof window !== 'undefined') {
    try {
      const { getAccessToken } = await import('@auth0/nextjs-auth0/client');
      const token = await getAccessToken();
      return {
        headers: {
          ...headers,
          authorization: token ? `Bearer ${token}` : '',
        },
      };
    } catch (error) {
      console.warn('Failed to get access token:', error);
      return {
        headers: {
          ...headers,
        },
      };
    }
  }
  return { headers };
});

// Error Link
const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message: msg, locations, path }) => {
      console.error(`GraphQL error: Message: ${msg}, Location: ${locations}, Path: ${path}`);
      
      // Show user-friendly error messages
      if (msg.includes('Authentication required')) {
        message.error('Please log in to continue');
      } else if (msg.includes('Permission denied')) {
        message.error('You do not have permission to perform this action');
      } else {
        message.error(msg);
      }
    });
  }

  if (networkError) {
    console.error(`Network error: ${networkError}`);
    message.error('Network error occurred. Please check your connection.');
  }
});

// Create Apollo Client
const client = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      User: {
        fields: {
          shifts: {
            merge(existing = [], incoming) {
              return incoming;
            },
          },
        },
      },
      Organization: {
        fields: {
          users: {
            merge(existing = [], incoming) {
              return incoming;
            },
          },
          locations: {
            merge(existing = [], incoming) {
              return incoming;
            },
          },
          shifts: {
            merge(existing = [], incoming) {
              return incoming;
            },
          },
        },
      },
      Query: {
        fields: {
          shifts: {
            merge(existing = [], incoming) {
              return incoming;
            },
          },
          activeShifts: {
            merge(existing = [], incoming) {
              return incoming;
            },
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
      notifyOnNetworkStatusChange: true,
    },
    query: {
      errorPolicy: 'all',
    },
  },
});

// Custom hook to update auth token
export const useUpdateAuthToken = () => {
  const { user } = useUser();

  const updateToken = async () => {
    if (user) {
      try {
        // For now, we'll use a simple token approach
        // In a real app, you'd implement proper token management
        console.log('User authenticated:', user.email);
        // You can implement proper token fetching here if needed
      } catch (error) {
        console.error('Error updating token:', error);
      }
    }
  };

  return updateToken;
};

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
