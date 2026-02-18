import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AppLayout } from '@/components/ui-system'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Red vs White Manager',
  description: 'Team splitter and match recorder',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className={inter.className}>
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  )
}
