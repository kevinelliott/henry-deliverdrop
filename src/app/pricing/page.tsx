import Link from 'next/link'

export default function PricingPage() {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: '/forever',
      desc: 'Try it risk-free',
      features: [
        '3 deliveries/month',
        'Up to 50MB per file',
        'Real-time view tracking',
        '"Powered by DeliverDrop" branding',
        'Activity timeline',
        'File lock/unlock controls',
      ],
      cta: 'Start Free',
      href: '/signup',
      accent: false,
    },
    {
      name: 'Pro',
      price: '$9',
      period: '/month',
      desc: 'For working freelancers',
      badge: 'Most Popular',
      features: [
        'Unlimited deliveries',
        'Up to 50MB per file',
        'Remove DeliverDrop branding',
        'Download tracking (who downloaded what)',
        'Expiry countdown timers',
        'Email client on unlock',
        'Priority support',
        'Delivery analytics',
      ],
      cta: 'Go Pro',
      href: '/signup',
      accent: true,
    },
    {
      name: 'Team',
      price: '$29',
      period: '/month',
      desc: 'For agencies & studios',
      features: [
        'Everything in Pro',
        'Up to 5 team members',
        'Custom domain',
        'Client CRM with history',
        'Bulk delivery creation',
        '250MB per file',
        'API access',
        'Priority support',
      ],
      cta: 'Start Team Trial',
      href: '/signup',
      accent: false,
    },
  ]

  return (
    <div className="min-h-screen">
      <nav className="border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-xl font-bold">
            <span className="text-[var(--accent-light)]">Deliver</span>Drop
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-[var(--text-muted)] hover:text-white transition">Log in</Link>
            <Link href="/signup" className="bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white px-4 py-2 rounded-lg text-sm font-medium transition">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Simple, Honest Pricing</h1>
          <p className="text-[var(--text-muted)] text-lg">
            One prevented non-payment pays for 5+ years of DeliverDrop Pro.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {plans.map((plan) => (
            <div key={plan.name} className={`rounded-2xl p-6 border relative ${plan.accent ? 'border-[var(--accent)] bg-[var(--accent)]/5' : 'border-[var(--border)] bg-[var(--bg-card)]'}`}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[var(--accent)] text-white text-xs px-3 py-1 rounded-full font-medium">
                  {plan.badge}
                </div>
              )}
              <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
              <p className="text-sm text-[var(--text-muted)] mb-3">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-[var(--text-muted)]">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="text-sm flex items-start gap-2">
                    <span className="text-[var(--success)] mt-0.5">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href={plan.href} className={`block text-center py-2.5 rounded-lg font-medium transition ${plan.accent ? 'bg-[var(--accent)] hover:bg-[var(--accent-light)] text-white' : 'border border-[var(--border)] hover:border-[var(--accent)]'}`}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* ROI Calculator */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">The Math Is Simple</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <div className="text-3xl font-bold text-[var(--danger)]">$4,800</div>
              <div className="text-sm text-[var(--text-muted)] mt-1">Average non-payment loss per incident</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[var(--success)]">$108</div>
              <div className="text-sm text-[var(--text-muted)] mt-1">DeliverDrop Pro — full year</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[var(--accent-light)]">44x</div>
              <div className="text-sm text-[var(--text-muted)] mt-1">Return on one prevented non-payment</div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center mb-8">Common Questions</h2>
          <div className="space-y-4">
            {[
              ['What does "locked" mean exactly?', 'When you create a delivery, your client gets a link that shows them the file names and sizes — but the download button is disabled and shows "Locked" until you flip the payment switch.'],
              ['Can clients bypass the lock?', 'No. Files are stored in private Supabase Storage. The download API checks payment status on every request and only generates signed URLs for paid deliveries. There\'s no public URL.'],
              ['How do I mark something as paid?', 'When you receive payment (via bank transfer, PayPal, wherever you normally get paid), click "Mark as Paid" in your dashboard. Files unlock instantly.'],
              ['What file types are supported?', 'Any file type up to 50MB (Pro: 50MB, Team: 250MB). Designs, code, documents, videos, audio, archives — everything.'],
              ['Can I use my own domain?', 'Custom domains are available on the Team plan. Free and Pro use deliverdrop.com/d/[token] links.'],
              ['What if a client disputes the work?', 'Re-locking files is instant — just click "Re-lock" in your dashboard. Files go back behind the paywall immediately.'],
            ].map(([q, a]) => (
              <div key={q} className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
                <h3 className="font-bold mb-2">{q}</h3>
                <p className="text-sm text-[var(--text-muted)]">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t border-[var(--border)] px-6 py-8 mt-8">
        <div className="max-w-6xl mx-auto text-center text-sm text-[var(--text-muted)]">
          <span className="text-[var(--accent-light)] font-bold">Deliver</span>Drop — Your files are your leverage.
        </div>
      </footer>
    </div>
  )
}
