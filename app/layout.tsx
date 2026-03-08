import type { Metadata } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

// Import all required fonts
import { Aladin, Nova_Cut } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: '--font-geist-mono' });
const aladin = Aladin({ weight: '400', subsets: ['latin'], variable: '--font-aladin' });
const novaCut = Nova_Cut({ weight: '400', subsets: ['latin'], variable: '--font-nova-cut' });

export const metadata: Metadata = {
  title: 'Xcream Xnder - Telegram Bulk Email Bot',
  description: 'Send single or bulk emails via SMTP directly from Telegram. Admin panel, user management, and animated progress tracking.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/favicon.svg',
        type: 'image/svg+xml',
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.variable} ${geistMono.variable} ${aladin.variable} ${novaCut.variable} antialiased`} style={{ fontFamily: 'var(--font-inter)' }}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
