'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Delivery {
  id: string
  token: string
  project_name: string
  client_name: string
  client_email: string | null
  invoice_amount: number
  status: string
  created_at: string
  expires_at: string | null
  paid_at: string | null
  file_count?: number
  view_count?: number
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: 'bg-[var(--warning)]/10 text-[var(--warning)] border-[var(--warning)]/30',
    paid: 'bg-[var(--success)]/10 text-[var(--success)] border-[var(--success)]/30',
    expired: 'bg-[var(--text-muted)]/10 text-[var(--text-muted)] border-[var(--text-muted)]/30',
    cancelled: 'bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/30',
  }
  const icons: Record<string, string> = { pending: '🔒', paid: '✅', expired: '⏰', cancelled: '❌' }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colors[status] || ''}`}>
      {icons[status]} {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function DashboardPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)

      const { data: delivs } = await supabase
        .from('deliveries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (delivs) {
        // Get file counts and view counts
        const enriched = await Promise.all(delivs.map(async (d) => {
          const { count: fileCount } = await supabase.from('delivery_files').select('*', { count: 'exact', head: true }).eq('delivery_id', d.id)
          const { count: viewCount } = await supabase.from('delivery_events').select('*', { count: 'exact', head: true }).eq('delivery_id', d.id).eq('event_type', 'viewed')
          return { ...d, file_count: fileCount || 0, view_count: viewCount || 0 }
        }))
        setDeliveries(enriched)
      }
      setLoading(false)
    }
    load()
  }, [supabase, router])

  const stats = {
    total: deliveries.length,
    pending: deliveries.filter(d => d.status === 'pending').length,
    paid: deliveries.filter(d => d.status === 'paid').length,
    totalValue: deliveries.reduce((s, d) => s + Number(d.invoice_amount), 0),
    pendingValue: deliveries.filter(d => d.status === 'pending').reduce((s, d) => s + Number(d.invoice_amount), 0),
    totalViews: deliveries.reduce((s, d) => s + (d.view_count || 0), 0),
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-[var(--text-muted)]">Loading...</div>

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/dashboard" className="text-xl font-bold">
            <span className="text-[var(--accent-light)]">Deliver</span>Drop
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--text-muted)]">{user?.email}</span>
            <button onClick={handleLogout} className="text-sm text-[var(--text-muted)] hover:text-white transition">Log out</button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Deliveries', value: stats.total, icon: '📦' },
            { label: 'Locked (Pending)', value: stats.pending, icon: '🔒' },
            { label: 'Paid & Delivered', value: stats.paid, icon: '✅' },
            { label: 'Pending Revenue', value: formatCurrency(stats.pendingValue), icon: '💰' },
            { label: 'Total Views', value: stats.totalViews, icon: '👁️' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-[var(--text-muted)]">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* New Delivery Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Your Deliveries</h2>
          <Link href="/dashboard/new" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-4 py-2 rounded-lg text-sm font-medium transition">
            + New Delivery
          </Link>
        </div>

        {/* Deliveries List */}
        {deliveries.length === 0 ? (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-12 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-xl font-bold mb-2">No deliveries yet</h3>
            <p className="text-[var(--text-muted)] mb-6">Create your first locked delivery and never send files before getting paid again.</p>
            <Link href="/dashboard/new" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-6 py-2.5 rounded-lg font-medium transition inline-block">
              Create Your First Delivery
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {deliveries.map((d) => (
              <Link key={d.id} href={`/dashboard/${d.id}`}
                className="block bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)] transition">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold">{d.project_name}</h3>
                      <StatusBadge status={d.status} />
                    </div>
                    <div className="flex gap-4 text-sm text-[var(--text-muted)]">
                      <span>👤 {d.client_name}</span>
                      <span>📁 {d.file_count} file{d.file_count !== 1 ? 's' : ''}</span>
                      <span>👁️ {d.view_count} view{d.view_count !== 1 ? 's' : ''}</span>
                      <span>{timeAgo(d.created_at)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{formatCurrency(d.invoice_amount)}</div>
                    {d.status === 'pending' && d.expires_at && (
                      <div className="text-xs text-[var(--warning)]">
                        Expires {new Date(d.expires_at).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
