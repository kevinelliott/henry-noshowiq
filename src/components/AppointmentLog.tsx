'use client';
import { useState, useEffect } from 'react';

interface Appointment {
  id: string; client_id: string; service_id: string; scheduled_at: string;
  status: string; revenue: number; notes: string;
  clients?: { name: string }; services?: { name: string; price: number };
}
interface Client { id: string; name: string; }
interface Service { id: string; name: string; price: number; }

const statusColors: Record<string, string> = {
  booked: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  no_show: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-500',
  late_cancel: 'bg-orange-100 text-orange-700',
};

export default function AppointmentLog({ headers }: { headers: Record<string, string> }) {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ client_id: '', service_id: '', scheduled_at: '', status: 'booked', revenue: '' });

  const load = () => {
    fetch('/api/v1?resource=appointments', { headers }).then(r => r.json()).then(setAppts);
    fetch('/api/v1?resource=clients', { headers }).then(r => r.json()).then(setClients);
    fetch('/api/v1?resource=services', { headers }).then(r => r.json()).then(setServices);
  };
  useEffect(() => { load(); }, []);

  async function addAppt(e: React.FormEvent) {
    e.preventDefault();
    const svc = services.find(s => s.id === form.service_id);
    await fetch('/api/v1', { method: 'POST', headers, body: JSON.stringify({
      resource: 'appointment', ...form, revenue: form.revenue || svc?.price || 0
    })});
    setForm({ client_id: '', service_id: '', scheduled_at: '', status: 'booked', revenue: '' });
    setShowForm(false);
    load();
  }

  async function updateStatus(id: string, status: string) {
    await fetch('/api/v1', { method: 'PATCH', headers, body: JSON.stringify({ resource: 'appointment', id, status }) });
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">Appointments ({appts.length})</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">
          + Add Appointment
        </button>
      </div>
      {showForm && (
        <form onSubmit={addAppt} className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-2 gap-3">
          <select value={form.client_id} onChange={e => setForm({...form, client_id: e.target.value})} required className="px-3 py-2 border rounded-lg text-sm">
            <option value="">Select Client</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={form.service_id} onChange={e => setForm({...form, service_id: e.target.value})} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">Select Service</option>
            {services.map(s => <option key={s.id} value={s.id}>{s.name} (${s.price})</option>)}
          </select>
          <input type="datetime-local" value={form.scheduled_at} onChange={e => setForm({...form, scheduled_at: e.target.value})} required
            className="px-3 py-2 border rounded-lg text-sm" />
          <input type="number" placeholder="Revenue $" value={form.revenue} onChange={e => setForm({...form, revenue: e.target.value})}
            className="px-3 py-2 border rounded-lg text-sm" step="0.01" />
          <button type="submit" className="col-span-2 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">Save</button>
        </form>
      )}
      <div className="bg-white rounded-xl shadow-sm divide-y">
        {appts.length === 0 ? (
          <p className="p-8 text-center text-gray-400">No appointments yet.</p>
        ) : appts.map(a => (
          <div key={a.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
            <div>
              <p className="font-medium text-gray-900">{a.clients?.name || 'Unknown'}</p>
              <p className="text-xs text-gray-400">
                {a.services?.name || 'No service'} • {new Date(a.scheduled_at).toLocaleString()} • ${Number(a.revenue).toFixed(2)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${statusColors[a.status] || 'bg-gray-100'}`}>{a.status.replace('_',' ')}</span>
              {a.status === 'booked' && (
                <div className="flex gap-1">
                  <button onClick={() => updateStatus(a.id, 'completed')} className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200" title="Completed">✓</button>
                  <button onClick={() => updateStatus(a.id, 'no_show')} className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200" title="No-show">✗</button>
                  <button onClick={() => updateStatus(a.id, 'late_cancel')} className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded hover:bg-orange-200" title="Late cancel">⏰</button>
                  <button onClick={() => updateStatus(a.id, 'cancelled')} className="text-xs px-2 py-1 bg-gray-100 text-gray-500 rounded hover:bg-gray-200" title="Cancelled">∅</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
