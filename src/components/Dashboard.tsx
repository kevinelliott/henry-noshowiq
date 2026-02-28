'use client';
import { useState, useEffect, useCallback } from 'react';
import IntelligencePanel from './IntelligencePanel';
import ClientList from './ClientList';
import AppointmentLog from './AppointmentLog';
import ServiceManager from './ServiceManager';

type Tab = 'intelligence' | 'clients' | 'appointments' | 'services';

export default function Dashboard({ token }: { token: string }) {
  const [tab, setTab] = useState<Tab>('intelligence');
  const [salon, setSalon] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

  const loadSalon = useCallback(async () => {
    const res = await fetch('/api/v1?resource=salon', { headers });
    if (res.ok) {
      setSalon(await res.json());
    } else if (res.status === 404) {
      // Create salon
      const r2 = await fetch('/api/v1', { method: 'POST', headers, body: JSON.stringify({ resource: 'salon', name: 'My Salon' }) });
      if (r2.ok) setSalon(await r2.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadSalon(); }, [loadSalon]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><p className="text-gray-400">Loading...</p></div>;

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'intelligence', label: 'Intelligence', icon: '🧠' },
    { key: 'clients', label: 'Clients', icon: '👥' },
    { key: 'appointments', label: 'Appointments', icon: '📅' },
    { key: 'services', label: 'Services', icon: '✂️' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔮</span>
          <div>
            <h1 className="font-bold text-gray-900">NoShowIQ</h1>
            <p className="text-xs text-gray-400">{salon?.name}</p>
          </div>
        </div>
        <button onClick={() => { localStorage.removeItem('noshowiq_token'); window.location.reload(); }}
          className="text-sm text-gray-400 hover:text-gray-600">Sign Out</button>
      </header>
      
      <nav className="bg-white border-b border-gray-100 px-6">
        <div className="flex gap-1">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition ${
                tab === t.key ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6">
        {tab === 'intelligence' && <IntelligencePanel headers={headers} />}
        {tab === 'clients' && <ClientList headers={headers} />}
        {tab === 'appointments' && <AppointmentLog headers={headers} />}
        {tab === 'services' && <ServiceManager headers={headers} />}
      </main>
    </div>
  );
}
