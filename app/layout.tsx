import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Roadmaps - Telegram Auth',
  description: 'Authentication via Telegram Login Widget',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}

