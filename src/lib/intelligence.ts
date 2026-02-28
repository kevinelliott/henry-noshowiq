// NoShowIQ Intelligence Engine

export interface ClientStats {
  clientId: string;
  clientName: string;
  totalAppointments: number;
  completed: number;
  noShows: number;
  lateCancels: number;
  cancelled: number;
  noShowRate: number;
  lateCancelRate: number;
  reliabilityScore: number;
  reliabilityGrade: string;
  revenueLost: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  depositRecommended: boolean;
  reminderStrategy: string;
  trend: 'improving' | 'stable' | 'declining';
}

export interface SalonIntelligence {
  totalClients: number;
  totalAppointments: number;
  overallNoShowRate: number;
  monthlyRevenueLost: number;
  annualRevenueLost: number;
  worstDay: string;
  worstHour: number;
  clientRiskBreakdown: { low: number; medium: number; high: number; critical: number };
  topNoShowers: ClientStats[];
  depositOpportunity: number;
  avgRevenuePerAppointment: number;
}

interface Appointment {
  id: string;
  client_id: string;
  scheduled_at: string;
  status: string;
  revenue: number;
  clients?: { name: string };
}

export function analyzeClient(clientName: string, clientId: string, appointments: Appointment[]): ClientStats {
  const total = appointments.length;
  const completed = appointments.filter(a => a.status === 'completed').length;
  const noShows = appointments.filter(a => a.status === 'no_show').length;
  const lateCancels = appointments.filter(a => a.status === 'late_cancel').length;
  const cancelled = appointments.filter(a => a.status === 'cancelled').length;

  const noShowRate = total > 0 ? noShows / total : 0;
  const lateCancelRate = total > 0 ? lateCancels / total : 0;

  // Reliability score: 100 base, -15 per no-show, -8 per late cancel, -2 per cancel
  // Weighted by recency: recent appointments count more
  let score = 100;
  const sorted = [...appointments].sort((a, b) => 
    new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
  );
  sorted.forEach((apt, i) => {
    const recencyWeight = Math.max(0.5, 1 - (i * 0.1)); // More recent = higher weight
    if (apt.status === 'no_show') score -= 15 * recencyWeight;
    if (apt.status === 'late_cancel') score -= 8 * recencyWeight;
    if (apt.status === 'cancelled') score -= 2 * recencyWeight;
  });
  score = Math.max(0, Math.min(100, score));

  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';
  
  const revenueLost = appointments
    .filter(a => a.status === 'no_show' || a.status === 'late_cancel')
    .reduce((sum, a) => sum + Number(a.revenue || 0), 0);

  const riskLevel: ClientStats['riskLevel'] = 
    noShowRate >= 0.4 ? 'critical' : 
    noShowRate >= 0.25 ? 'high' : 
    noShowRate >= 0.1 ? 'medium' : 'low';

  // Trend: compare first half vs second half of appointments
  let trend: ClientStats['trend'] = 'stable';
  if (total >= 4) {
    const mid = Math.floor(total / 2);
    const firstHalf = sorted.slice(mid);
    const secondHalf = sorted.slice(0, mid);
    const firstNoShowRate = firstHalf.filter(a => a.status === 'no_show').length / firstHalf.length;
    const secondNoShowRate = secondHalf.filter(a => a.status === 'no_show').length / secondHalf.length;
    if (secondNoShowRate < firstNoShowRate - 0.1) trend = 'improving';
    else if (secondNoShowRate > firstNoShowRate + 0.1) trend = 'declining';
  }

  const depositRecommended = noShowRate >= 0.2 || (noShows >= 2 && total <= 5);

  const reminderStrategy = 
    riskLevel === 'critical' ? '24h + 2h + 30min reminders + require deposit' :
    riskLevel === 'high' ? '24h + 2h reminders + suggest deposit' :
    riskLevel === 'medium' ? '24h + 2h reminders' :
    '24h reminder';

  return {
    clientId, clientName, totalAppointments: total, completed, noShows, lateCancels, cancelled,
    noShowRate, lateCancelRate, reliabilityScore: Math.round(score),
    reliabilityGrade: grade, revenueLost, riskLevel, depositRecommended,
    reminderStrategy, trend
  };
}

export function analyzeSalon(appointments: Appointment[], clientMap: Map<string, string>): SalonIntelligence {
  const total = appointments.length;
  const noShows = appointments.filter(a => a.status === 'no_show');
  const lateCancels = appointments.filter(a => a.status === 'late_cancel');
  const overallNoShowRate = total > 0 ? noShows.length / total : 0;

  const revenueLost = [...noShows, ...lateCancels].reduce((s, a) => s + Number(a.revenue || 0), 0);
  
  // Estimate monthly/annual from data range
  const dates = appointments.map(a => new Date(a.scheduled_at).getTime());
  const rangeMs = dates.length >= 2 ? Math.max(...dates) - Math.min(...dates) : 30 * 86400000;
  const rangeDays = Math.max(1, rangeMs / 86400000);
  const monthlyRevenueLost = (revenueLost / rangeDays) * 30;
  const annualRevenueLost = monthlyRevenueLost * 12;

  // Worst day of week
  const dayCount: Record<string, number> = {};
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  noShows.forEach(a => {
    const d = days[new Date(a.scheduled_at).getDay()];
    dayCount[d] = (dayCount[d] || 0) + 1;
  });
  const worstDay = Object.entries(dayCount).sort((a,b) => b[1] - a[1])[0]?.[0] || 'N/A';

  // Worst hour
  const hourCount: Record<number, number> = {};
  noShows.forEach(a => {
    const h = new Date(a.scheduled_at).getHours();
    hourCount[h] = (hourCount[h] || 0) + 1;
  });
  const worstHour = Number(Object.entries(hourCount).sort((a,b) => b[1] - a[1])[0]?.[0] || 0);

  // Per-client analysis
  const byClient = new Map<string, Appointment[]>();
  appointments.forEach(a => {
    const arr = byClient.get(a.client_id) || [];
    arr.push(a);
    byClient.set(a.client_id, arr);
  });

  const clientStats: ClientStats[] = [];
  const riskBreakdown = { low: 0, medium: 0, high: 0, critical: 0 };
  let depositOpportunity = 0;

  byClient.forEach((apts, clientId) => {
    const name = clientMap.get(clientId) || 'Unknown';
    const stats = analyzeClient(name, clientId, apts);
    clientStats.push(stats);
    riskBreakdown[stats.riskLevel]++;
    if (stats.depositRecommended) depositOpportunity += stats.revenueLost;
  });

  const topNoShowers = clientStats
    .filter(c => c.noShows > 0)
    .sort((a, b) => b.revenueLost - a.revenueLost)
    .slice(0, 10);

  const avgRevenue = total > 0 
    ? appointments.reduce((s, a) => s + Number(a.revenue || 0), 0) / total 
    : 0;

  return {
    totalClients: byClient.size,
    totalAppointments: total,
    overallNoShowRate,
    monthlyRevenueLost: Math.round(monthlyRevenueLost),
    annualRevenueLost: Math.round(annualRevenueLost),
    worstDay,
    worstHour,
    clientRiskBreakdown: riskBreakdown,
    topNoShowers,
    depositOpportunity: Math.round(depositOpportunity),
    avgRevenuePerAppointment: Math.round(avgRevenue * 100) / 100
  };
}
