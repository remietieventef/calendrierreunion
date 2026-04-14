import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

// ============================================================
// Font Configuration
// ============================================================
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  preload: true,
});

// ============================================================
// Metadata
// ============================================================
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  ),
  title: {
    default: 'CalendrierReunion – Page Builder',
    template: '%s | CalendrierReunion',
  },
  description:
    'Create beautiful, customizable landing pages and link-in-bio pages with CalendrierReunion. Drag-and-drop builder, analytics, and more.',
  keywords: [
    'page builder',
    'link in bio',
    'landing page',
    'drag and drop',
    'link management',
  ],
  authors: [{ name: 'CalendrierReunion' }],
  creator: 'CalendrierReunion',
  publisher: 'CalendrierReunion',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    siteName: 'CalendrierReunion',
    title: 'CalendrierReunion – Page Builder',
    description:
      'Create beautiful, customizable landing pages and link-in-bio pages.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'CalendrierReunion Page Builder',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CalendrierReunion – Page Builder',
    description:
      'Create beautiful, customizable landing pages and link-in-bio pages.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#6366f1' },
    { media: '(prefers-color-scheme: dark)', color: '#4f46e5' },
  ],
};

// ============================================================
// Root Layout
// ============================================================
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        {/* Preconnect to external origins */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* DNS prefetch for Supabase */}
        <link
          rel="dns-prefetch"
          href={process.env.NEXT_PUBLIC_SUPABASE_URL}
        />
      </head>
      <body
        className={`${inter.className} min-h-screen bg-white text-slate-900 antialiased`}
        suppressHydrationWarning
      >
        {/* Main content */}
        {children}

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={8}
          containerStyle={{
            top: 16,
            right: 16,
          }}
          toastOptions={{
            // Default options for all toasts
            duration: 4000,
            style: {
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: '0.75rem',
              border: '1px solid #e2e8f0',
              padding: '12px 16px',
              boxShadow:
                '0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.06)',
              fontSize: '0.875rem',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: '500',
              maxWidth: '380px',
            },
            // Success toasts
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#22c55e',
                secondary: '#ffffff',
              },
              style: {
                background: '#f0fdf4',
                color: '#166534',
                border: '1px solid #bbf7d0',
              },
            },
            // Error toasts
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
              style: {
                background: '#fef2f2',
                color: '#991b1b',
                border: '1px solid #fecaca',
              },
            },
            // Loading toasts
            loading: {
              iconTheme: {
                primary: '#6366f1',
                secondary: '#ffffff',
              },
              style: {
                background: '#eef2ff',
                color: '#3730a3',
                border: '1px solid #c7d2fe',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
