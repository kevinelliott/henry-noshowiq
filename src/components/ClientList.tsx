'use client';
import { useState, useEffect } from 'react';

interface Client { id: string; name: string; email: string; phone: string; notes: string; }

export default function ClientList({ headers }: { headers: Record<string, string> }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });

  const load = () => fetch('/api/v1?resource=clients', { headers }).then(r => r.json()).then(setClients);
  useEffect(() => { load(); }, []);

  async function addClient(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/v1', { method: 'POST', headers, body: JSON.stringify({ resource: 'client', ...form }) });
    setForm({ name: '', email: '', phone: '', notes: '' });
    setShowForm(false);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">Clients ({clients.length})</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">
          + Add Client
        </button>
      </div>
      {showForm && (
        <form onSubmit={addClient} className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-2 gap-3">
          <input placeholder="Name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
            className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
            className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
            className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
            className="px-3 py-2 border rounded-lg text-sm" />
          <button type="submit" className="col-span-2 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">Save</button>
        </form>
      )}
      <div className="bg-white rounded-xl shadow-sm divide-y">
        {clients.length === 0 ? (
          <p className="p-8 text-center text-gray-400">No clients yet. Add your first client above.</p>
        ) : clients.map(c => (
          <div key={c.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
            <div>
              <p className="font-medium text-gray-900">{c.name}</p>
              <p className="text-xs text-gray-400">{[c.email, c.phone].filter(Boolean).join(' • ')}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
