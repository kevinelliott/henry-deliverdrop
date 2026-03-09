'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link href="/" className="text-2xl font-bold block text-center mb-8">
          <span className="text-[var(--accent-light)]">Deliver</span>Drop
        </Link>
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8">
          <h1 className="text-xl font-bold mb-6">Create Account</h1>
          <p className="text-sm text-[var(--text-muted)] mb-6">Start locking your deliverables behind payment. Free for 3 deliveries/month.</p>
          {error && <div className="bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-sm p-3 rounded-lg mb-4">{error}</div>}
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="text-sm text-[var(--text-muted)] block mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none" />
            </div>
            <div>
              <label className="text-sm text-[var(--text-muted)] block mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-white focus:border-[var(--accent)] outline-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white py-2.5 rounded-lg font-medium transition disabled:opacity-50">
              {loading ? 'Creating account...' : 'Create Free Account'}
            </button>
          </form>
          <p className="text-sm text-[var(--text-muted)] text-center mt-4">
            Already have an account? <Link href="/login" className="text-[var(--accent-light)] hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
