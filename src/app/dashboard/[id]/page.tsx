'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface DeliveryFile { id: string; file_name: string; file_size: number; file_type: string; storage_path: string }
interface DeliveryEvent { id: string; event_type: string; created_at: string; metadata: Record<string, unknown> | null; ip_address: string | null }
interface Delivery {
  id: string; token: string; project_name: string; client_name: string; client_email: string | null
  invoice_amount: number; status: string; notes: string | null; created_at: string; expires_at: string | null; paid_at: string | null
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B'
  const k = 1024, sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

function eventIcon(type: string) {
  return { viewed: '👁️', downloaded: '⬇️', paid: '💰', expired: '⏰', created: '📦', file_uploaded: '📤' }[type] || '📋'
}

export default function DeliveryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [delivery, setDelivery] = useState<Delivery | null>(null)
  const [files, setFiles] = useState<DeliveryFile[]>([])
  const [events, setEvents] = useState<DeliveryEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const { data: d } = await supabase.from('deliveries').select('*').eq('id', params.id).eq('user_id', user.id).single()
      if (!d) { router.push('/dashboard'); return }
      setDelivery(d)

      const { data: f } = await supabase.from('delivery_files').select('*').eq('delivery_id', d.id).order('created_at')
      if (f) setFiles(f)

      const { data: e } = await supabase.from('delivery_events').select('*').eq('delivery_id', d.id).order('created_at', { ascending: false }).limit(50)
      if (e) setEvents(e)

      setLoading(false)
    }
    load()
  }, [params.id, supabase, router])

  async function markAsPaid() {
    if (!delivery) return
    const now = new Date().toISOString()
    await supabase.from('deliveries').update({ status: 'paid', paid_at: now }).eq('id', delivery.id)
    await supabase.from('delivery_events').insert({ delivery_id: delivery.id, event_type: 'paid', metadata: { marked_by: 'owner' } })
    setDelivery({ ...delivery, status: 'paid', paid_at: now })
    setEvents(prev => [{ id: crypto.randomUUID(), event_type: 'paid', created_at: now, metadata: null, ip_address: null }, ...prev])
  }

  async function markAsPending() {
    if (!delivery) return
    await supabase.from('deliveries').update({ status: 'pending', paid_at: null }).eq('id', delivery.id)
    setDelivery({ ...delivery, status: 'pending', paid_at: null })
  }

  function copyLink() {
    if (!delivery) return
    navigator.clipboard.writeText(`${window.location.origin}/d/${delivery.token}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-[var(--text-muted)]">Loading...</div>
  if (!delivery) return null

  const deliveryUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/d/${delivery.token}`
  const viewCount = events.filter(e => e.event_type === 'viewed').length
  const downloadCount = events.filter(e => e.event_type === 'downloaded').length

  return (
    <div className="min-h-screen">
      <nav className="border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link href="/dashboard" className="text-xl font-bold">
            <span className="text-[var(--accent-light)]">Deliver</span>Drop
          </Link>
          <Link href="/dashboard" className="text-sm text-[var(--text-muted)] hover:text-white transition">← Dashboard</Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">{delivery.project_name}</h1>
            <p className="text-[var(--text-muted)]">For {delivery.client_name} {delivery.client_email && `(${delivery.client_email})`}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{formatCurrency(delivery.invoice_amount)}</div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium mt-1 ${
              delivery.status === 'paid'
                ? 'bg-[var(--success)]/10 text-[var(--success)] border border-[var(--success)]/30'
                : 'bg-[var(--warning)]/10 text-[var(--warning)] border border-[var(--warning)]/30'
            }`}>
              {delivery.status === 'paid' ? '✅ Paid' : '🔒 Locked'}
            </span>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 mb-6 flex flex-wrap items-center gap-3">
          <button onClick={copyLink}
            className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-4 py-2 rounded-lg text-sm font-medium transition">
            {copied ? '✓ Copied!' : '🔗 Copy Delivery Link'}
          </button>
          {delivery.status === 'pending' ? (
            <button onClick={markAsPaid}
              className="bg-[var(--success)] hover:opacity-90 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
              💰 Mark as Paid (Unlock Files)
            </button>
          ) : (
            <button onClick={markAsPending}
              className="border border-[var(--border)] hover:border-[var(--warning)] text-[var(--warning)] px-4 py-2 rounded-lg text-sm font-medium transition">
              🔒 Re-lock Files
            </button>
          )}
          <a href={deliveryUrl} target="_blank" rel="noopener noreferrer"
            className="border border-[var(--border)] hover:border-[var(--accent)] px-4 py-2 rounded-lg text-sm font-medium transition">
            👁️ Preview Client Page
          </a>
        </div>

        {/* Delivery Link */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 mb-6">
          <div className="text-sm text-[var(--text-muted)] mb-2">Client delivery link:</div>
          <div className="flex items-center gap-2">
            <code className="flex-1 bg-[var(--bg)] px-4 py-2 rounded-lg text-sm text-[var(--accent-light)] overflow-x-auto">{deliveryUrl}</code>
            <button onClick={copyLink} className="text-sm text-[var(--accent-light)] hover:text-white transition whitespace-nowrap">
              {copied ? '✓' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Files */}
          <div className="md:col-span-2">
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6">
              <h2 className="font-bold text-lg mb-4">📁 Files ({files.length})</h2>
              <div className="space-y-2">
                {files.map((f) => (
                  <div key={f.id} className="flex items-center justify-between bg-[var(--bg)] rounded-lg px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{delivery.status === 'paid' ? '✅' : '🔒'}</span>
                      <div>
                        <div className="text-sm font-medium">{f.file_name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{formatBytes(f.file_size)}</div>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${delivery.status === 'paid' ? 'text-[var(--success)]' : 'text-[var(--danger)]'}`}>
                      {delivery.status === 'paid' ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{viewCount}</div>
                <div className="text-xs text-[var(--text-muted)]">👁️ Views</div>
              </div>
              <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{downloadCount}</div>
                <div className="text-xs text-[var(--text-muted)]">⬇️ Downloads</div>
              </div>
              <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold">{files.length}</div>
                <div className="text-xs text-[var(--text-muted)]">📁 Files</div>
              </div>
            </div>
          </div>

          {/* Activity Timeline */}
          <div>
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6">
              <h2 className="font-bold text-lg mb-4">📋 Activity</h2>
              {events.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">No activity yet. Share the link with your client.</p>
              ) : (
                <div className="space-y-3">
                  {events.map((ev) => (
                    <div key={ev.id} className="flex items-start gap-3">
                      <span className="text-lg">{eventIcon(ev.event_type)}</span>
                      <div>
                        <div className="text-sm capitalize">{ev.event_type.replace('_', ' ')}</div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {new Date(ev.created_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notes */}
            {delivery.notes && (
              <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6 mt-4">
                <h2 className="font-bold text-lg mb-2">📝 Notes</h2>
                <p className="text-sm text-[var(--text-muted)]">{delivery.notes}</p>
              </div>
            )}

            {/* Details */}
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6 mt-4">
              <h2 className="font-bold text-lg mb-3">📋 Details</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Created</span>
                  <span>{new Date(delivery.created_at).toLocaleDateString()}</span>
                </div>
                {delivery.expires_at && (
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Expires</span>
                    <span className="text-[var(--warning)]">{new Date(delivery.expires_at).toLocaleDateString()}</span>
                  </div>
                )}
                {delivery.paid_at && (
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Paid</span>
                    <span className="text-[var(--success)]">{new Date(delivery.paid_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
