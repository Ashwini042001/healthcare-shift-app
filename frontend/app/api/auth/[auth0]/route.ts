import { handleAuth, handleLogin, handleCallback, handleLogout, handleProfile } from '@auth0/nextjs-auth0';
import type { NextApiRequest, NextApiResponse } from 'next';
import type { Session } from '@auth0/nextjs-auth0';

export const GET = handleAuth({
  login: handleLogin({
    returnTo: '/dashboard'
  }),
  logout: handleLogout({
    returnTo: '/'
  }),
  callback: handleCallback({
    afterCallback: async (req: NextApiRequest, res: NextApiResponse, session: Session) => {
      // Here you can create/update the user in your database
      console.log('User logged in:', session.user);
      return session;
    }
  }),
  profile: handleProfile({
    refetch: true
  })
});
