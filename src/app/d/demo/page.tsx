'use client'

import Link from 'next/link'

function formatBytes(bytes: number) {
  const k = 1024, sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const demoDelivery = {
  project_name: 'Brand Identity Package',
  client_name: 'Marcus Webb',
  invoice_amount: 4800,
  status: 'pending',
  notes: 'Included: Primary logo (SVG/PNG), secondary mark, brand guidelines PDF, typography files, and color swatches. All files export-ready for print and digital use.',
  expires_at: new Date(Date.now() + 11 * 86400000).toISOString(),
  files: [
    { id: '1', file_name: 'logo-primary.svg', file_size: 48200, file_type: 'image/svg+xml' },
    { id: '2', file_name: 'logo-secondary.svg', file_size: 31400, file_type: 'image/svg+xml' },
    { id: '3', file_name: 'brand-guidelines.pdf', file_size: 8420000, file_type: 'application/pdf' },
    { id: '4', file_name: 'typography-files.zip', file_size: 12300000, file_type: 'application/zip' },
    { id: '5', file_name: 'logo-exports.zip', file_size: 5600000, file_type: 'application/zip' },
  ],
  viewEvents: [
    { time: '2 minutes ago', label: 'You (demo)' },
    { time: '3 hours ago', label: 'Marcus Webb — viewed for 4 min' },
    { time: 'Yesterday 2:14 PM', label: 'Marcus Webb — viewed for 8 min' },
    { time: 'Yesterday 9:30 AM', label: 'Marcus Webb — first view' },
  ]
}

function fileIcon(type: string) {
  if (type?.startsWith('image/')) return '🖼️'
  if (type?.includes('pdf')) return '📄'
  if (type?.includes('zip')) return '📦'
  return '📁'
}

function getDaysLeft() {
  const diff = new Date(demoDelivery.expires_at).getTime() - Date.now()
  return Math.max(0, Math.floor(diff / 86400000))
}

export default function DemoPage() {
  const totalSize = demoDelivery.files.reduce((s, f) => s + f.file_size, 0)

  return (
    <div className="min-h-screen">
      {/* Demo Banner */}
      <div className="bg-[var(--accent)]/20 border-b border-[var(--accent)]/30 px-6 py-2 text-center text-sm">
        🎯 <strong>Demo Mode</strong> — This is what your client sees when files are locked. &nbsp;
        <Link href="/signup" className="text-[var(--accent-light)] hover:underline font-medium">Create your free account →</Link>
      </div>

      {/* Status Bar */}
      <div className="bg-[var(--warning)]/10 px-6 py-3 text-center text-sm font-medium text-[var(--warning)]">
        🔒 Files are locked until payment is confirmed.
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Status Icon */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-4">🔒</div>
          <h1 className="text-3xl font-bold mb-2">{demoDelivery.project_name}</h1>
          <p className="text-[var(--text-muted)]">Delivery for <strong className="text-white">{demoDelivery.client_name}</strong></p>
        </div>

        {/* Invoice */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 mb-6 text-center">
          <div className="text-sm text-[var(--text-muted)] mb-1">Amount Due</div>
          <div className="text-4xl font-bold">${demoDelivery.invoice_amount.toLocaleString()}</div>
          <div className="text-sm mt-2 text-[var(--warning)]">
            ⏰ {getDaysLeft()} days remaining before this delivery expires
          </div>
        </div>

        {/* Notes */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 mb-6">
          <div className="text-sm text-[var(--text-muted)] mb-1">📝 Notes from sender</div>
          <p className="text-sm">{demoDelivery.notes}</p>
        </div>

        {/* Files — LOCKED */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-[var(--border)] flex justify-between items-center">
            <div>
              <h2 className="font-bold text-lg">Deliverable Files</h2>
              <p className="text-sm text-[var(--text-muted)]">{demoDelivery.files.length} files — {formatBytes(totalSize)}</p>
            </div>
            <span className="text-3xl grayscale opacity-50">🔒</span>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {demoDelivery.files.map((file) => (
              <div key={file.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{fileIcon(file.file_type)}</span>
                  <div>
                    <div className="font-medium">{file.file_name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{formatBytes(file.file_size)}</div>
                  </div>
                </div>
                <span className="text-sm text-[var(--danger)] flex items-center gap-1.5">🔒 Locked</span>
              </div>
            ))}
          </div>

          <div className="px-6 py-6 bg-[var(--bg)] text-center">
            <div className="text-lg font-bold mb-2">Payment Required</div>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
              These files will be available for download once the sender confirms receipt of <strong className="text-white">${demoDelivery.invoice_amount.toLocaleString()}</strong>.
            </p>
          </div>
        </div>

        {/* What the SENDER sees — split demo */}
        <div className="border border-[var(--accent)]/40 rounded-2xl p-6 bg-[var(--accent)]/5">
          <div className="text-sm font-bold text-[var(--accent-light)] mb-4 uppercase tracking-wider">Meanwhile, in your DeliverDrop Dashboard...</div>
          <div className="space-y-3">
            <div className="bg-[var(--bg-card)] rounded-xl p-4">
              <div className="text-sm font-medium mb-2">👁️ Client Activity</div>
              <div className="space-y-2">
                {demoDelivery.viewEvents.map((ev, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-[var(--text-muted)]">{ev.label}</span>
                    <span className="text-xs text-[var(--text-muted)]">{ev.time}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="bg-[var(--bg-card)] rounded-lg p-3">
                <div className="text-xl font-bold text-[var(--accent-light)]">4</div>
                <div className="text-xs text-[var(--text-muted)]">Views</div>
              </div>
              <div className="bg-[var(--bg-card)] rounded-lg p-3">
                <div className="text-xl font-bold text-[var(--warning)]">$4,800</div>
                <div className="text-xs text-[var(--text-muted)]">Pending</div>
              </div>
              <div className="bg-[var(--bg-card)] rounded-lg p-3">
                <div className="text-xl font-bold">{getDaysLeft()}d</div>
                <div className="text-xs text-[var(--text-muted)]">Left</div>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)] text-center">
              When Marcus pays → click &quot;Mark as Paid&quot; → files unlock instantly
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-8">
          <Link href="/signup" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-8 py-3 rounded-lg font-medium text-lg transition inline-block">
            Start Locking Your Files — Free
          </Link>
          <p className="text-sm text-[var(--text-muted)] mt-2">3 free deliveries/month. No credit card.</p>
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
