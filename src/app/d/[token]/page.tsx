'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

interface DeliveryData {
  id: string; token: string; project_name: string; client_name: string
  invoice_amount: number; status: string; notes: string | null
  created_at: string; expires_at: string | null; paid_at: string | null
  files: { id: string; file_name: string; file_size: number; file_type: string }[]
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

function fileIcon(type: string) {
  if (type?.startsWith('image/')) return '🖼️'
  if (type?.startsWith('video/')) return '🎬'
  if (type?.startsWith('audio/')) return '🎵'
  if (type?.includes('pdf')) return '📄'
  if (type?.includes('zip') || type?.includes('rar')) return '📦'
  return '📁'
}

function ExpiryCountdown({ expiresAt }: { expiresAt: string }) {
  const [timeLeft, setTimeLeft] = useState('')

  useEffect(() => {
    function update() {
      const diff = new Date(expiresAt).getTime() - Date.now()
      if (diff <= 0) { setTimeLeft('Expired'); return }
      const days = Math.floor(diff / 86400000)
      const hours = Math.floor((diff % 86400000) / 3600000)
      const mins = Math.floor((diff % 3600000) / 60000)
      if (days > 0) setTimeLeft(`${days}d ${hours}h remaining`)
      else if (hours > 0) setTimeLeft(`${hours}h ${mins}m remaining`)
      else setTimeLeft(`${mins}m remaining`)
    }
    update()
    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [expiresAt])

  return <span className="text-[var(--warning)]">{timeLeft}</span>
}

export default function PublicDeliveryPage() {
  const params = useParams()
  const [delivery, setDelivery] = useState<DeliveryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/delivery/${params.token}`)
        if (!res.ok) throw new Error('Delivery not found')
        const data = await res.json()
        setDelivery(data)

        // Track view
        await fetch(`/api/delivery/${params.token}/event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: 'viewed' }),
        })
      } catch {
        setError('Delivery not found or has expired.')
      }
      setLoading(false)
    }
    load()
  }, [params.token])

  async function downloadFile(fileId: string, fileName: string) {
    if (!delivery || delivery.status !== 'paid') return
    setDownloading(fileId)
    try {
      const res = await fetch(`/api/delivery/${params.token}/download/${fileId}`)
      if (!res.ok) throw new Error('Download failed')
      const { url } = await res.json()
      // Track download
      await fetch(`/api/delivery/${params.token}/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: 'downloaded', file_id: fileId }),
      })
      // Download via signed URL
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch {
      alert('Download failed. Please try again.')
    }
    setDownloading(null)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-[var(--text-muted)]">Loading delivery...</div>
  if (error || !delivery) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">❌</div>
          <h1 className="text-2xl font-bold mb-2">Delivery Not Found</h1>
          <p className="text-[var(--text-muted)]">{error || 'This delivery may have expired or been removed.'}</p>
        </div>
      </div>
    )
  }

  const isPaid = delivery.status === 'paid'
  const isExpired = delivery.expires_at && new Date(delivery.expires_at) < new Date() && !isPaid
  const totalSize = delivery.files.reduce((s, f) => s + f.file_size, 0)

  return (
    <div className="min-h-screen">
      {/* Header bar */}
      <div className={`px-6 py-3 text-center text-sm font-medium ${isPaid ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--warning)]/10 text-[var(--warning)]'}`}>
        {isPaid ? '✅ Payment received — files are unlocked. Download below.' : isExpired ? '⏰ This delivery has expired.' : '🔒 Files are locked until payment is confirmed.'}
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Status Icon */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-4">{isPaid ? '📦' : isExpired ? '⏰' : '🔒'}</div>
          <h1 className="text-3xl font-bold mb-2">{delivery.project_name}</h1>
          <p className="text-[var(--text-muted)]">Delivery for <strong className="text-white">{delivery.client_name}</strong></p>
        </div>

        {/* Invoice Amount */}
        <div className={`rounded-2xl p-6 mb-6 text-center border ${isPaid ? 'bg-[var(--success)]/5 border-[var(--success)]/30' : 'bg-[var(--bg-card)] border-[var(--border)]'}`}>
          <div className="text-sm text-[var(--text-muted)] mb-1">{isPaid ? 'Payment Confirmed' : 'Amount Due'}</div>
          <div className="text-4xl font-bold">{formatCurrency(delivery.invoice_amount)}</div>
          {!isPaid && delivery.expires_at && !isExpired && (
            <div className="text-sm mt-2">
              ⏰ <ExpiryCountdown expiresAt={delivery.expires_at} />
            </div>
          )}
          {isPaid && delivery.paid_at && (
            <div className="text-sm text-[var(--success)] mt-2">
              Paid on {new Date(delivery.paid_at).toLocaleDateString()}
            </div>
          )}
        </div>

        {/* Notes */}
        {delivery.notes && (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 mb-6">
            <div className="text-sm text-[var(--text-muted)] mb-1">📝 Notes from sender</div>
            <p className="text-sm">{delivery.notes}</p>
          </div>
        )}

        {/* Files List */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border)] flex justify-between items-center">
            <div>
              <h2 className="font-bold text-lg">Deliverable Files</h2>
              <p className="text-sm text-[var(--text-muted)]">{delivery.files.length} file{delivery.files.length !== 1 ? 's' : ''} — {formatBytes(totalSize)}</p>
            </div>
            <span className={`text-3xl ${isPaid ? '' : 'grayscale opacity-50'}`}>
              {isPaid ? '✅' : '🔒'}
            </span>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {delivery.files.map((file) => (
              <div key={file.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{fileIcon(file.file_type)}</span>
                  <div>
                    <div className={`font-medium ${!isPaid ? 'select-none' : ''}`}>{file.file_name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{formatBytes(file.file_size)}</div>
                  </div>
                </div>
                {isPaid ? (
                  <button
                    onClick={() => downloadFile(file.id, file.file_name)}
                    disabled={downloading === file.id}
                    className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                  >
                    {downloading === file.id ? '⏳' : '⬇️ Download'}
                  </button>
                ) : (
                  <span className="text-sm text-[var(--danger)] flex items-center gap-1.5">
                    🔒 Locked
                  </span>
                )}
              </div>
            ))}
          </div>

          {!isPaid && !isExpired && (
            <div className="px-6 py-6 bg-[var(--bg)] text-center">
              <div className="text-lg font-bold mb-2">Payment Required</div>
              <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
                These files will be available for download once the sender confirms payment of {formatCurrency(delivery.invoice_amount)}.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 pt-6 border-t border-[var(--border)]">
          <Link href="/" className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-light)] transition">
            Powered by <span className="font-bold"><span className="text-[var(--accent-light)]">Deliver</span>Drop</span> — Lock files behind payment
          </Link>
        </div>
      </div>
    </div>
  )
}
