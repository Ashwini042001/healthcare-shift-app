import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-client';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const client = jwksClient({
  jwksUri: `https://${process.env.AUTH0_DOMAIN}/.well-known/jwks.json`,
});

function getKey(header: any, callback: any) {
  client.getSigningKey(header.kid, (err: any, key: any) => {
    const signingKey = key?.publicKey || key?.rsaPublicKey;
    callback(null, signingKey);
  });
}

export const verifyToken = (token: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!token) {
      resolve(null);
      return;
    }

    const cleanToken = token.replace('Bearer ', '');

    jwt.verify(
      cleanToken,
      getKey,
      {
        audience: process.env.AUTH0_AUDIENCE,
        issuer: `https://${process.env.AUTH0_DOMAIN}/`,
        algorithms: ['RS256'],
      },
      (err: any, decoded: any) => {
        if (err) {
          console.error('Token verification failed:', err);
          resolve(null);
        } else {
          resolve(decoded);
        }
      }
    );
  });
};

export const createContext = async ({ req }: { req: any }) => {
  const token = req.headers.authorization;
  const user = await verifyToken(token);

  // Only return user if properly authenticated
  // No fallback user - this ensures proper authentication is required
  
  return {
    user, // Will be null if not authenticated
    prisma, // pass Prisma client here so resolvers can use it
  };
};
