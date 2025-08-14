import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    domain: process.env.NEXT_PUBLIC_AUTH0_DOMAIN || 'NOT_SET',
    clientId: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID || 'NOT_SET',
    audience: process.env.NEXT_PUBLIC_AUTH0_AUDIENCE || 'NOT_SET',
    baseUrl: process.env.AUTH0_BASE_URL || 'NOT_SET',
    issuerBaseUrl: process.env.AUTH0_ISSUER_BASE_URL || 'NOT_SET',
    secretSet: process.env.AUTH0_SECRET ? 'SET' : 'NOT_SET'
  });
}
