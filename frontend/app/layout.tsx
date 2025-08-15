import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { UserProvider } from '@auth0/nextjs-auth0/client';
import { ApolloWrapper } from '@/lib/apollo-wrapper';
import { AppProvider } from '@/contexts/AppContext';
import { ConfigProvider } from 'antd';
import { antdTheme } from '@/lib/theme';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Healthcare Shift Management',
  description: 'Manage healthcare worker shifts with location-based tracking',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Healthcare Shifts',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: 'no',
  themeColor: '#1890ff',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1890ff" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className={inter.className}>
        <UserProvider>
          <ApolloWrapper>
            <ConfigProvider theme={antdTheme}>
              <AppProvider>
                <div className="min-h-screen bg-gray-50">
                  {children}
                </div>
              </AppProvider>
            </ConfigProvider>
          </ApolloWrapper>
        </UserProvider>
        <script src="/sw-register.js" defer></script>
      </body>
    </html>
  );
}
