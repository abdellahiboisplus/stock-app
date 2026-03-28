export const dynamic = 'force-dynamic'
export const revalidate = 0

import type { Metadata } from 'next'
import './globals.css'
import { Sidebar } from './_components/sidebar'

export const metadata: Metadata = {
  title: 'StockPro - Gestion de Stock',
  description: 'Application de gestion de stock MVP',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" dir="ltr">
      <body className="bg-neutral-50 text-neutral-900 antialiased">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-8 ml-60">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  )
}