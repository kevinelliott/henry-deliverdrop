'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

function fileIcon(type: string) {
  if (type.startsWith('image/')) return '🖼️'
  if (type.startsWith('video/')) return '🎬'
  if (type.startsWith('audio/')) return '🎵'
  if (type.includes('pdf')) return '📄'
  if (type.includes('zip') || type.includes('rar')) return '📦'
  if (type.includes('doc') || type.includes('word')) return '📝'
  if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) return '📊'
  return '📁'
}

export default function NewDeliveryPage() {
  const [projectName, setProjectName] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [invoiceAmount, setInvoiceAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [expiryDays, setExpiryDays] = useState('14')
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const dropped = Array.from(e.dataTransfer.files)
    setFiles(prev => [...prev, ...dropped])
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)])
    }
  }, [])

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (files.length === 0) { setError('Please add at least one file'); return }
    setUploading(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Create delivery record
      const expiresAt = expiryDays !== 'never'
        ? new Date(Date.now() + parseInt(expiryDays) * 86400000).toISOString()
        : null

      const { data: delivery, error: deliveryError } = await supabase
        .from('deliveries')
        .insert({
          user_id: user.id,
          project_name: projectName,
          client_name: clientName,
          client_email: clientEmail || null,
          invoice_amount: parseFloat(invoiceAmount) || 0,
          notes: notes || null,
          expires_at: expiresAt,
        })
        .select()
        .single()

      if (deliveryError) throw deliveryError

      // Upload files to Supabase Storage
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const storagePath = `${user.id}/${delivery.id}/${file.name}`

        const { error: uploadError } = await supabase.storage
          .from('deliverables')
          .upload(storagePath, file, { cacheControl: '3600', upsert: false })

        if (uploadError) throw uploadError

        // Create file record
        const { error: fileError } = await supabase
          .from('delivery_files')
          .insert({
            delivery_id: delivery.id,
            file_name: file.name,
            file_size: file.size,
            file_type: file.type,
            storage_path: storagePath,
          })

        if (fileError) throw fileError

        // Track upload event
        await supabase.from('delivery_events').insert({
          delivery_id: delivery.id,
          event_type: 'file_uploaded',
          metadata: { file_name: file.name, file_size: file.size },
        })

        setUploadProgress(Math.round(((i + 1) / files.length) * 100))
      }

      // Track creation event
      await supabase.from('delivery_events').insert({
        delivery_id: delivery.id,
        event_type: 'created',
        metadata: { file_count: files.length, invoice_amount: parseFloat(invoiceAmount) || 0 },
      })

      router.push(`/dashboard/${delivery.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link href="/dashboard" className="text-xl font-bold">
            <span className="text-[var(--accent-light)]">Deliver</span>Drop
          </Link>
          <Link href="/dashboard" className="text-sm text-[var(--text-muted)] hover:text-white transition">← Back to Dashboard</Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-2">Create New Delivery</h1>
        <p className="text-[var(--text-muted)] mb-8">Upload your deliverables and send a locked link to your client.</p>

        {error && <div className="bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-sm p-3 rounded-lg mb-6">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Details */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6 space-y-4">
            <h2 className="font-bold text-lg">Project Details</h2>
            <div>
              <label className="text-sm text-[var(--text-muted)] block mb-1">Project Name *</label>
              <input type="text" value={projectName} onChange={(e) => setProjectName(e.target.value)} required
                placeholder="e.g. Website Redesign, Logo Package"
                className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-[var(--text-muted)] block mb-1">Client Name *</label>
                <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} required
                  placeholder="John Smith"
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none" />
              </div>
              <div>
                <label className="text-sm text-[var(--text-muted)] block mb-1">Client Email</label>
                <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-[var(--text-muted)] block mb-1">Invoice Amount ($) *</label>
                <input type="number" value={invoiceAmount} onChange={(e) => setInvoiceAmount(e.target.value)} required
                  min="0" step="0.01" placeholder="2500.00"
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none" />
              </div>
              <div>
                <label className="text-sm text-[var(--text-muted)] block mb-1">Expires After</label>
                <select value={expiryDays} onChange={(e) => setExpiryDays(e.target.value)}
                  className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none">
                  <option value="7">7 days</option>
                  <option value="14">14 days</option>
                  <option value="30">30 days</option>
                  <option value="60">60 days</option>
                  <option value="90">90 days</option>
                  <option value="never">Never</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm text-[var(--text-muted)] block mb-1">Notes for client (optional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                placeholder="Included: 3 logo variations, brand guidelines PDF, and source files."
                className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none resize-none" />
            </div>
          </div>

          {/* File Upload */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6">
            <h2 className="font-bold text-lg mb-4">Deliverable Files</h2>
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 text-center hover:border-[var(--accent)] transition cursor-pointer"
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <div className="text-4xl mb-3">📤</div>
              <p className="font-medium mb-1">Drop files here or click to browse</p>
              <p className="text-sm text-[var(--text-muted)]">Up to 50MB per file. Any file type.</p>
              <input id="file-input" type="file" multiple onChange={handleFileSelect} className="hidden" />
            </div>

            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center justify-between bg-[var(--bg)] rounded-lg px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{fileIcon(file.type)}</span>
                      <div>
                        <div className="text-sm font-medium">{file.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">{formatBytes(file.size)}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => removeFile(i)}
                      className="text-[var(--text-muted)] hover:text-[var(--danger)] transition text-sm">✕</button>
                  </div>
                ))}
                <div className="text-sm text-[var(--text-muted)] pt-2">
                  {files.length} file{files.length !== 1 ? 's' : ''} — {formatBytes(files.reduce((s, f) => s + f.size, 0))} total
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <button type="submit" disabled={uploading}
            className="w-full bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white py-3 rounded-lg font-medium text-lg transition disabled:opacity-50">
            {uploading
              ? `Uploading... ${uploadProgress}%`
              : `🔒 Lock & Create Delivery`
            }
          </button>
          {uploading && (
            <div className="w-full bg-[var(--bg)] rounded-full h-2">
              <div className="bg-[var(--accent)] h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
