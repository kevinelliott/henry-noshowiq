'use client';
import { useState, useEffect } from 'react';
import AuthGate from '@/components/AuthGate';
import Dashboard from '@/components/Dashboard';

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [showApp, setShowApp] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('noshowiq_token');
    if (saved) { setToken(saved); setShowApp(true); }
  }, []);

  function handleAuth(t: string) {
    localStorage.setItem('noshowiq_token', t);
    setToken(t);
    setShowApp(true);
  }

  if (showApp && token) return <Dashboard token={token} />;
  if (showApp) return <AuthGate onAuth={handleAuth} />;

  // Landing Page
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <header className="bg-gradient-to-br from-rose-50 via-white to-amber-50">
        <nav className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔮</span>
            <span className="font-bold text-gray-900">NoShowIQ</span>
          </div>
          <button onClick={() => setShowApp(true)} className="px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">
            Get Started Free
          </button>
        </nav>
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="inline-block px-3 py-1 bg-rose-100 text-rose-600 rounded-full text-sm font-medium mb-6">
            Stop losing $2,000+/month to no-shows
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
            Know which clients<br />will <span className="text-rose-500">no-show</span><br />before they do
          </h1>
          <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto">
            AI-powered reliability scoring for every client. Know who needs deposits, 
            who needs extra reminders, and how much no-shows actually cost you.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <button onClick={() => setShowApp(true)} className="px-8 py-4 bg-rose-500 text-white rounded-xl text-lg font-semibold hover:bg-rose-600 shadow-lg shadow-rose-200">
              Start Free — No Card Required
            </button>
          </div>
          <p className="mt-4 text-sm text-gray-400">Free for up to 20 clients. No credit card.</p>
        </div>
      </header>

      {/* Pain Point */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">The no-show problem is costing you</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { stat: '20-30%', label: 'Average salon no-show rate', icon: '📊' },
              { stat: '$67', label: 'Average revenue lost per no-show', icon: '💸' },
              { stat: '$16,000', label: 'Annual loss for a 5-chair salon', icon: '🔥' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="text-3xl mb-3">{s.icon}</div>
                <p className="text-3xl font-bold text-rose-500">{s.stat}</p>
                <p className="text-gray-500 mt-2">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Intelligence Features */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Five layers of intelligence</h2>
          <p className="text-center text-gray-500 mb-12 max-w-2xl mx-auto">Not just tracking — prediction. Every feature is designed to prevent revenue loss before it happens.</p>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: '🎯', title: 'Client Reliability Scores (A–F)', desc: 'Every client gets a reliability grade based on their history. Recency-weighted — recent behavior matters more than old patterns.' },
              { icon: '⚠️', title: 'Risk Level Classification', desc: 'Low / Medium / High / Critical. Know exactly which clients need deposits, which need extra reminders, and which to watch.' },
              { icon: '💰', title: 'Revenue Loss Calculator', desc: 'See exactly how much no-shows cost you — per month, per year, per client. The numbers will shock you.' },
              { icon: '📱', title: 'Smart Reminder Strategy', desc: 'Automatic recommendation: low-risk gets 1 reminder, critical-risk gets 3 reminders + required deposit. Per-client, not blanket.' },
              { icon: '📈', title: 'Trend Detection', desc: 'Is a client improving or declining? Catch a loyal client turning flaky before you lose them — or celebrate a reformed no-shower.' },
              { icon: '🗓️', title: 'Pattern Analysis', desc: 'Which day and time have the most no-shows? Double-book strategically during high-risk slots.' },
            ].map(f => (
              <div key={f.title} className="bg-gray-50 rounded-xl p-6 hover:shadow-md transition">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-900">{f.title}</h3>
                <p className="text-gray-500 text-sm mt-2">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Simple pricing</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Free', price: '$0', period: 'forever', features: ['20 clients', '100 appointments/mo', 'Reliability scores', 'Basic analytics'], cta: 'Start Free', highlight: false },
              { name: 'Pro', price: '$19', period: '/month', features: ['Unlimited clients', 'Unlimited appointments', 'All 5 intelligence layers', 'Trend detection', 'Export reports', 'Priority support'], cta: 'Start Pro', highlight: true },
              { name: 'Studio', price: '$39', period: '/month', features: ['Everything in Pro', 'Multiple locations', 'Team access', 'Custom branding', 'API access', 'SMS integration'], cta: 'Contact Us', highlight: false },
            ].map(p => (
              <div key={p.name} className={`rounded-2xl p-6 ${p.highlight ? 'bg-rose-500 text-white ring-4 ring-rose-200 scale-105' : 'bg-white'}`}>
                <h3 className={`font-semibold ${p.highlight ? 'text-white' : 'text-gray-900'}`}>{p.name}</h3>
                <p className="mt-2"><span className="text-4xl font-bold">{p.price}</span><span className={`text-sm ${p.highlight ? 'text-rose-100' : 'text-gray-400'}`}>{p.period}</span></p>
                <ul className="mt-6 space-y-2">
                  {p.features.map(f => <li key={f} className={`text-sm flex items-center gap-2 ${p.highlight ? 'text-rose-100' : 'text-gray-600'}`}>✓ {f}</li>)}
                </ul>
                <button onClick={() => setShowApp(true)}
                  className={`mt-6 w-full py-2 rounded-lg font-medium text-sm ${p.highlight ? 'bg-white text-rose-600 hover:bg-rose-50' : 'bg-rose-500 text-white hover:bg-rose-600'}`}>
                  {p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why not just use your salon software?</h2>
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 font-medium text-gray-500">Feature</th>
                  <th className="p-4 font-medium text-gray-500">Mindbody<br/><span className="text-xs">$139/mo</span></th>
                  <th className="p-4 font-medium text-gray-500">Vagaro<br/><span className="text-xs">$30-85/mo</span></th>
                  <th className="p-4 font-medium text-rose-500">NoShowIQ<br/><span className="text-xs">$19/mo</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[
                  ['Client reliability scores', '❌', '❌', '✅'],
                  ['Risk level classification', '❌', '❌', '✅'],
                  ['Revenue loss calculator', '❌', '❌', '✅'],
                  ['Per-client reminder strategy', '❌', '❌', '✅'],
                  ['Trend detection', '❌', '❌', '✅'],
                  ['No-show pattern analysis', '⚠️ Basic', '⚠️ Basic', '✅ Advanced'],
                  ['Deposit recommendations', '❌', '❌', '✅ Smart'],
                ].map(([feature, ...cols]) => (
                  <tr key={feature as string}>
                    <td className="p-4 font-medium text-gray-900">{feature}</td>
                    {cols.map((c, i) => <td key={i} className="p-4 text-center">{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-gray-400 text-sm mt-4">NoShowIQ works alongside your existing salon software — it doesn&apos;t replace it.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-rose-500 to-rose-600">
        <div className="max-w-3xl mx-auto px-6 text-center text-white">
          <h2 className="text-3xl font-bold">Stop guessing. Start knowing.</h2>
          <p className="mt-4 text-lg text-rose-100">Your no-show problem has a pattern. NoShowIQ finds it.</p>
          <button onClick={() => setShowApp(true)} className="mt-8 px-8 py-4 bg-white text-rose-600 rounded-xl text-lg font-semibold hover:bg-rose-50 shadow-lg">
            Get Started Free
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-900 text-gray-400 text-center text-sm">
        <p>© 2026 NoShowIQ — No-show intelligence for salons and spas</p>
      </footer>
    </div>
  );
}
