import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DeliverDrop — Lock Files Behind Payment',
  description: 'Stop delivering work before getting paid. Lock your deliverables behind payment. Clients download when the check clears.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
