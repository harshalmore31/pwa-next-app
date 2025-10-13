import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PWAManager } from "@/components/PWAManager";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#2563eb' },
    { media: '(prefers-color-scheme: dark)', color: '#1e40af' }
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'SkyNet Wifi Services, Bhusawal',
    template: '%s | SkyNet Wifi Services'
  },
  description: 'SkyNet Wifi Services Bhusawal - Employee Record Tracking System - Manage and track field service records efficiently',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SkyNet Wifi Services',
    startupImage: [
      '/icon-192x192.png',
      '/icon-512x512.png',
    ],
  },
  formatDetection: {
    telephone: true, // Enable phone number detection for customer contacts
  },
  openGraph: {
    type: 'website',
    siteName: 'SkyNet Wifi Services, Bhusawal',
    title: 'SkyNet Wifi Services, Bhusawal',
    description: 'SkyNet Wifi Services Bhusawal - Employee Record Tracking System',
    images: ['/icon-512x512.png'],
  },
  twitter: {
    card: 'summary',
    title: 'SkyNet Wifi Services, Bhusawal',
    description: 'SkyNet Wifi Services Bhusawal - Employee Record Tracking System',
    images: ['/icon-512x512.png'],
  },
  icons: {
    shortcut: '/icon-192x192.png',
    apple: [
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    other: [
      {
        rel: 'mask-icon',
        url: '/icon-192x192.svg',
        color: '#2563eb',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <meta name="application-name" content="SkyNet Wifi Services" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="SkyNet Wifi Services" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <meta name="msapplication-TileColor" content="#2563eb" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased h-full bg-white text-gray-900`}
      >
        {children}
        <PWAManager />
      </body>
    </html>
  );
}
