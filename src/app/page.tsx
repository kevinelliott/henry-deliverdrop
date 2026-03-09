'use client'

import Link from 'next/link'
import { useState } from 'react'

function LeverageCalculator() {
  const [projects, setProjects] = useState(5)
  const [avgValue, setAvgValue] = useState(3000)
  const unpaidRate = 0.29
  const atRisk = projects * avgValue * unpaidRate
  const monthly = projects * avgValue / 12

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 max-w-lg mx-auto">
      <h3 className="text-xl font-bold mb-6 text-center">💰 How Much Are You Losing?</h3>
      <div className="space-y-6">
        <div>
          <label className="text-sm text-[var(--text-muted)] block mb-2">Projects per year</label>
          <input
            type="range" min="1" max="50" value={projects}
            onChange={(e) => setProjects(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
          <span className="text-2xl font-bold text-[var(--accent-light)]">{projects}</span>
        </div>
        <div>
          <label className="text-sm text-[var(--text-muted)] block mb-2">Average project value</label>
          <input
            type="range" min="500" max="25000" step="500" value={avgValue}
            onChange={(e) => setAvgValue(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
          <span className="text-2xl font-bold text-[var(--accent-light)]">${avgValue.toLocaleString()}</span>
        </div>
        <div className="border-t border-[var(--border)] pt-6 space-y-3">
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">Annual revenue at risk (29% non-payment rate)</span>
            <span className="text-2xl font-bold text-[var(--danger)]">${atRisk.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">DeliverDrop costs</span>
            <span className="text-xl font-bold text-[var(--success)]">$9/mo</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">ROI: protecting ${atRisk.toLocaleString()} for $108/yr</span>
            <span className="text-xl font-bold text-[var(--success)]">{Math.round(atRisk / 108)}x return</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function HowItWorks() {
  const steps = [
    { num: '1', icon: '📤', title: 'Upload Your Deliverables', desc: 'Upload finished files — designs, code, documents, videos. Up to 50MB per file.' },
    { num: '2', icon: '🔗', title: 'Send the Delivery Link', desc: 'Client gets a professional delivery page. They can see file names and sizes — but can\'t download.' },
    { num: '3', icon: '🔒', title: 'Files Stay Locked', desc: 'Your files are locked behind a paywall. Client sees exactly what they\'re getting but can\'t access it.' },
    { num: '4', icon: '💸', title: 'Mark as Paid → Files Unlock', desc: 'When payment clears, flip the switch. Client gets instant download access. Done.' },
  ]

  return (
    <div className="grid md:grid-cols-4 gap-6">
      {steps.map((step) => (
        <div key={step.num} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-6 text-center relative">
          <div className="text-4xl mb-4">{step.icon}</div>
          <div className="absolute -top-3 -left-3 w-8 h-8 bg-[var(--accent)] rounded-full flex items-center justify-center text-sm font-bold">{step.num}</div>
          <h3 className="font-bold mb-2">{step.title}</h3>
          <p className="text-sm text-[var(--text-muted)]">{step.desc}</p>
        </div>
      ))}
    </div>
  )
}

function ComparisonTable() {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="p-4 text-[var(--text-muted)]">Feature</th>
            <th className="p-4 text-center text-[var(--danger)]">Without DeliverDrop</th>
            <th className="p-4 text-center text-[var(--success)]">With DeliverDrop</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {[
            ['File delivery', 'Email/WeTransfer — no control', 'Locked delivery page'],
            ['Payment leverage', 'Zero. Files already sent.', 'Files locked until paid'],
            ['View tracking', 'No idea if client saw it', 'Real-time view & download events'],
            ['Follow-up', '2+ hours/week writing polite emails', 'Files speak for themselves'],
            ['Non-payment rate', '29% of freelancers ghosted', 'Near 0% — files are the incentive'],
            ['Professional look', 'Zip file attached to email', 'Branded delivery page'],
            ['Cost', 'Free (but you lose $4K+/yr)', '$9/mo (protects $4K+/yr)'],
          ].map(([feature, without, withDD]) => (
            <tr key={feature} className="border-b border-[var(--border)]">
              <td className="p-4 font-medium">{feature}</td>
              <td className="p-4 text-center text-[var(--text-muted)]">{without}</td>
              <td className="p-4 text-center">{withDD}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">
            <span className="text-[var(--accent-light)]">Deliver</span>Drop
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/d/demo" className="text-sm text-[var(--text-muted)] hover:text-white transition">Live Demo</Link>
            <Link href="/pricing" className="text-sm text-[var(--text-muted)] hover:text-white transition">Pricing</Link>
            <Link href="/login" className="text-sm text-[var(--text-muted)] hover:text-white transition">Log in</Link>
            <Link href="/signup" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-4 py-2 rounded-lg text-sm font-medium transition">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="inline-block bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-sm px-4 py-1.5 rounded-full mb-6">
          ⚠️ 71% of freelancers have been paid late. 29% have been ghosted entirely.
        </div>
        <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
          Stop Delivering Work<br />
          <span className="text-[var(--accent-light)]">Before Getting Paid</span>
        </h1>
        <p className="text-xl text-[var(--text-muted)] max-w-2xl mx-auto mb-8">
          Upload your deliverables. Send a locked link. Client sees what they&apos;re getting — but can&apos;t download until payment clears. <strong className="text-white">Your files are your leverage.</strong>
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/signup" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-8 py-3 rounded-lg font-medium text-lg transition">
            Start Locking Files — Free
          </Link>
          <Link href="/d/demo" className="border border-[var(--border)] hover:border-[var(--accent)] text-white px-8 py-3 rounded-lg font-medium text-lg transition">
            See Live Demo →
          </Link>
        </div>
        <p className="text-sm text-[var(--text-muted)] mt-4">Free for up to 3 deliveries/month. No credit card.</p>
      </section>

      {/* Problem Statement */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-[var(--bg-card)] border border-[var(--danger)]/30 rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-4 text-center">The Freelancer&apos;s Trap 🪤</h2>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl mb-2">📁</div>
              <p className="text-sm text-[var(--text-muted)]">You finish the work and send final files via email, WeTransfer, or Google Drive.</p>
            </div>
            <div>
              <div className="text-3xl mb-2">👻</div>
              <p className="text-sm text-[var(--text-muted)]">&quot;Looks great, will pay Friday.&quot; Friday comes. Silence. You follow up. More silence.</p>
            </div>
            <div>
              <div className="text-3xl mb-2">💸</div>
              <p className="text-sm text-[var(--text-muted)]">3 weeks later, you have zero leverage. They already have your work. You&apos;re not negotiating — you&apos;re begging.</p>
            </div>
          </div>
          <p className="text-center mt-6 text-[var(--danger)] font-medium">The moment you send your files, your leverage disappears.</p>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How DeliverDrop Works</h2>
        <HowItWorks />
      </section>

      {/* Calculator */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">The Cost of Not Using DeliverDrop</h2>
        <p className="text-center text-[var(--text-muted)] mb-10">According to the Freelancers Union, 29% of freelancers have had a client refuse to pay.</p>
        <LeverageCalculator />
      </section>

      {/* Comparison */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">The Difference Is Leverage</h2>
        <ComparisonTable />
      </section>

      {/* Who It's For */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">Built for Anyone Who Delivers Files for Money</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ['🎨', 'Designers', 'Logos, brand kits, UI designs'],
            ['💻', 'Developers', 'Code, websites, apps'],
            ['📸', 'Photographers', 'Photo sets, edited galleries'],
            ['🎬', 'Videographers', 'Final cuts, raw footage'],
            ['✍️', 'Writers', 'Articles, copy, manuscripts'],
            ['📊', 'Consultants', 'Reports, strategy docs'],
            ['🎵', 'Musicians', 'Tracks, mixes, masters'],
            ['📐', 'Architects', 'Drawings, plans, renders'],
          ].map(([emoji, title, desc]) => (
            <div key={title} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 text-center hover:border-[var(--accent)] transition">
              <div className="text-2xl mb-2">{emoji}</div>
              <div className="font-medium text-sm">{title}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">Simple Pricing</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: 'Free', price: '$0', period: '/forever', features: ['3 deliveries/month', '50MB per file', 'View tracking', 'Delivery page branding'], cta: 'Start Free', accent: false },
            { name: 'Pro', price: '$9', period: '/month', features: ['Unlimited deliveries', '50MB per file', 'Remove branding', 'Download tracking', 'Expiry countdowns', 'Priority support'], cta: 'Go Pro', accent: true },
            { name: 'Team', price: '$29', period: '/month', features: ['Everything in Pro', 'Team members', 'Custom domain', 'Client CRM', 'Bulk deliveries', 'API access'], cta: 'Start Team', accent: false },
          ].map((plan) => (
            <div key={plan.name} className={`rounded-2xl p-6 border ${plan.accent ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-[var(--border)] bg-[var(--bg-card)]'}`}>
              <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-[var(--text-muted)]">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="text-sm flex items-center gap-2">
                    <span className="text-[var(--success)]">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className={`block text-center py-2 rounded-lg font-medium transition ${plan.accent ? 'bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white' : 'border border-[var(--border)] hover:border-[var(--accent)]'}`}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold mb-4">Your Files Are Your Leverage.<br />Start Using Them.</h2>
        <p className="text-[var(--text-muted)] text-lg mb-8">
          Every file you send without DeliverDrop is leverage you&apos;re giving away for free.
        </p>
        <Link href="/signup" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-8 py-3 rounded-lg font-medium text-lg transition inline-block">
          Start Locking Files — Free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-[var(--text-muted)]">
            <span className="text-[var(--accent-light)] font-bold">Deliver</span>Drop — Lock files behind payment. Get paid.
          </div>
          <div className="flex gap-6 text-sm text-[var(--text-muted)]">
            <Link href="/d/demo" className="hover:text-white transition">Demo</Link>
            <Link href="/pricing" className="hover:text-white transition">Pricing</Link>
            <Link href="/login" className="hover:text-white transition">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
