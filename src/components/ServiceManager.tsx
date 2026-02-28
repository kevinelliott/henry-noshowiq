'use client';
import { useState, useEffect } from 'react';

interface Service { id: string; name: string; duration_min: number; price: number; }

export default function ServiceManager({ headers }: { headers: Record<string, string> }) {
  const [services, setServices] = useState<Service[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', duration_min: '60', price: '' });

  const load = () => fetch('/api/v1?resource=services', { headers }).then(r => r.json()).then(setServices);
  useEffect(() => { load(); }, []);

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/v1', { method: 'POST', headers, body: JSON.stringify({
      resource: 'service', name: form.name, duration_min: parseInt(form.duration_min), price: parseFloat(form.price)
    })});
    setForm({ name: '', duration_min: '60', price: '' });
    setShowForm(false);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">Services ({services.length})</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">
          + Add Service
        </button>
      </div>
      {showForm && (
        <form onSubmit={addService} className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-3 gap-3">
          <input placeholder="Service name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
            className="px-3 py-2 border rounded-lg text-sm" />
          <input type="number" placeholder="Duration (min)" value={form.duration_min} onChange={e => setForm({...form, duration_min: e.target.value})}
            className="px-3 py-2 border rounded-lg text-sm" />
          <input type="number" placeholder="Price $" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required step="0.01"
            className="px-3 py-2 border rounded-lg text-sm" />
          <button type="submit" className="col-span-3 py-2 bg-rose-500 text-white rounded-lg text-sm font-medium hover:bg-rose-600">Save</button>
        </form>
      )}
      <div className="bg-white rounded-xl shadow-sm divide-y">
        {services.length === 0 ? (
          <p className="p-8 text-center text-gray-400">No services yet. Add your salon services above.</p>
        ) : services.map(s => (
          <div key={s.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
            <div>
              <p className="font-medium text-gray-900">{s.name}</p>
              <p className="text-xs text-gray-400">{s.duration_min} min</p>
            </div>
            <p className="font-semibold text-gray-900">${Number(s.price).toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
