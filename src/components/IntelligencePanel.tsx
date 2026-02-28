'use client';
import { useState, useEffect } from 'react';

interface SalonIntel {
  totalClients: number;
  totalAppointments: number;
  overallNoShowRate: number;
  monthlyRevenueLost: number;
  annualRevenueLost: number;
  worstDay: string;
  worstHour: number;
  clientRiskBreakdown: { low: number; medium: number; high: number; critical: number };
  topNoShowers: Array<{
    clientName: string; noShows: number; reliabilityGrade: string;
    reliabilityScore: number; revenueLost: number; riskLevel: string;
    depositRecommended: boolean; reminderStrategy: string; trend: string;
    noShowRate: number; totalAppointments: number;
  }>;
  depositOpportunity: number;
  avgRevenuePerAppointment: number;
}

const riskColors: Record<string, string> = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

const gradeColors: Record<string, string> = {
  A: 'text-green-600', B: 'text-blue-600', C: 'text-yellow-600', D: 'text-orange-600', F: 'text-red-600'
};

export default function IntelligencePanel({ headers }: { headers: Record<string, string> }) {
  const [data, setData] = useState<SalonIntel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1?resource=intelligence', { headers })
      .then(r => r.json()).then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-400 text-center py-12">Analyzing your data...</p>;
  if (!data || data.totalAppointments === 0) return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4">🔮</div>
      <h2 className="text-xl font-bold text-gray-700 mb-2">No data yet</h2>
      <p className="text-gray-400">Add clients, services, and appointments to see intelligence.</p>
    </div>
  );

  const formatHour = (h: number) => {
    if (h === 0) return '12 AM';
    if (h < 12) return `${h} AM`;
    if (h === 12) return '12 PM';
    return `${h - 12} PM`;
  };

  return (
    <div className="space-y-6">
      {/* Revenue Impact Banner */}
      <div className="bg-gradient-to-r from-red-500 to-rose-600 rounded-2xl p-6 text-white">
        <h2 className="text-lg font-medium opacity-90">Revenue Lost to No-Shows</h2>
        <div className="flex items-end gap-6 mt-2">
          <div>
            <p className="text-4xl font-bold">${data.monthlyRevenueLost.toLocaleString()}<span className="text-lg opacity-70">/mo</span></p>
          </div>
          <div className="opacity-80">
            <p className="text-xl font-semibold">${data.annualRevenueLost.toLocaleString()}/year</p>
          </div>
        </div>
        <p className="mt-3 text-sm opacity-80">
          💡 Requiring deposits for high-risk clients could recover up to <strong>${data.depositOpportunity.toLocaleString()}</strong>
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs text-gray-400 uppercase tracking-wide">No-Show Rate</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{(data.overallNoShowRate * 100).toFixed(1)}%</p>
          <p className="text-xs text-gray-400 mt-1">Industry avg: 20-30%</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Worst Day</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{data.worstDay}</p>
          <p className="text-xs text-gray-400 mt-1">Most no-shows</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Worst Time</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatHour(data.worstHour)}</p>
          <p className="text-xs text-gray-400 mt-1">Consider double-booking</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-xs text-gray-400 uppercase tracking-wide">Avg Revenue/Appt</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">${data.avgRevenuePerAppointment}</p>
        </div>
      </div>

      {/* Client Risk Breakdown */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Client Risk Distribution</h3>
        <div className="flex gap-2 h-8 rounded-lg overflow-hidden">
          {(['low','medium','high','critical'] as const).map(level => {
            const count = data.clientRiskBreakdown[level];
            const pct = data.totalClients > 0 ? (count / data.totalClients) * 100 : 0;
            if (pct === 0) return null;
            const colors = { low: 'bg-green-400', medium: 'bg-yellow-400', high: 'bg-orange-400', critical: 'bg-red-400' };
            return <div key={level} className={`${colors[level]} flex items-center justify-center text-xs font-medium text-white`} style={{ width: `${pct}%` }}>
              {count}
            </div>;
          })}
        </div>
        <div className="flex gap-4 mt-3 text-xs text-gray-500">
          <span>🟢 Low: {data.clientRiskBreakdown.low}</span>
          <span>🟡 Medium: {data.clientRiskBreakdown.medium}</span>
          <span>🟠 High: {data.clientRiskBreakdown.high}</span>
          <span>🔴 Critical: {data.clientRiskBreakdown.critical}</span>
        </div>
      </div>

      {/* Top No-Showers */}
      {data.topNoShowers.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">⚠️ Clients Requiring Attention</h3>
          <div className="space-y-3">
            {data.topNoShowers.map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                <div className="flex items-center gap-3">
                  <span className={`text-2xl font-bold ${gradeColors[c.reliabilityGrade] || 'text-gray-400'}`}>{c.reliabilityGrade}</span>
                  <div>
                    <p className="font-medium text-gray-900">{c.clientName}</p>
                    <p className="text-xs text-gray-400">
                      {c.noShows} no-shows / {c.totalAppointments} appts ({(c.noShowRate * 100).toFixed(0)}%)
                      {c.trend === 'improving' && ' 📈 Improving'}
                      {c.trend === 'declining' && ' 📉 Declining'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full ${riskColors[c.riskLevel]}`}>{c.riskLevel}</span>
                  <p className="text-sm font-medium text-red-500 mt-1">-${c.revenueLost.toLocaleString()}</p>
                  {c.depositRecommended && <p className="text-xs text-amber-600 mt-0.5">💰 Require deposit</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reminder Strategy Guide */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">📱 Smart Reminder Strategy</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { risk: 'Low Risk (A-B)', strategy: '24h reminder only', color: 'border-green-200 bg-green-50' },
            { risk: 'Medium Risk (C)', strategy: '24h + 2h reminders', color: 'border-yellow-200 bg-yellow-50' },
            { risk: 'High Risk (D)', strategy: '24h + 2h + suggest deposit', color: 'border-orange-200 bg-orange-50' },
            { risk: 'Critical (F)', strategy: '24h + 2h + 30min + REQUIRE deposit', color: 'border-red-200 bg-red-50' },
          ].map(r => (
            <div key={r.risk} className={`border rounded-lg p-3 ${r.color}`}>
              <p className="font-medium text-sm text-gray-900">{r.risk}</p>
              <p className="text-xs text-gray-600 mt-1">{r.strategy}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
