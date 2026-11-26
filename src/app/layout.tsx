import type { Metadata, Viewport } from 'next';
import React, { Suspense } from 'react';
import './globals.css';
import { AppProvider } from '@/components/AppContext';
import { AuthProvider } from '@/components/AuthContext';
import { PwaProvider } from '@/components/PwaContext';
import { AuthModal } from '@/components/AuthModal';
import { ConversationHistoryDrawer } from '@/components/ConversationHistoryDrawer';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NavigationProgressBar } from '@/components/NavigationProgressBar';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#F1EDE1',
};

export const metadata: Metadata = {
  title: 'MyLaws — Intelligent Legal Assistance for Every Citizen of Bangladesh',
  description:
    'Understand your rights, view verified statutory grounding, get clear action checklists, and prepare print-ready complaints and General Diary drafts.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MyLaws',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-bg-light text-primary-light transition-colors duration-200 relative selection:bg-accent-light/20 selection:text-primary-light">
        <AppProvider>
          <PwaProvider>
            <AuthProvider>
              {/* Top Navigation Loading Bar for Moving Between Pages */}
              <Suspense fallback={null}>
                <NavigationProgressBar />
              </Suspense>

              {/* Main Application Shell */}
              <div className="min-h-screen flex flex-col pb-16 md:pb-0 relative z-10">
                {children}
              </div>

              <AuthModal />
              <ConversationHistoryDrawer />
              <MobileBottomNav />
            </AuthProvider>
          </PwaProvider>
        </AppProvider>
      </body>
    </html>
  );
}
