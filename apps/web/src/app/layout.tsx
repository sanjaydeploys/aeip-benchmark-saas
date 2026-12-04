import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';

import '../styles/tokens.css';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'AEIP Benchmark SaaS',
    template: '%s | AEIP',
  },
  description: 'Multi-tenant project management platform built by 21 autonomous agents.',
  robots: { index: false, follow: false }, // override per-page in production
  icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)',  color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-surface-0 text-text-primary`}>
        {children}
      </body>
    </html>
  );
}
