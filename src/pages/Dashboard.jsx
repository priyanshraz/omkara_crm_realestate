import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  Users, Flame, Thermometer, Snowflake,
  MapPin, CheckCircle2, UserPlus, TrendingUp,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format, subDays, startOfDay, isToday } from 'date-fns';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [leads, setLeads] = useState([]);
  const [siteVisits, setSiteVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [leadsRes, visitsRes] = await Promise.all([
        supabase.from('leads').select('*'),
        supabase.from('site_visit').select('*'),
      ]);
      setLeads(leadsRes.data || []);
      setSiteVisits(visitsRes.data || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  // Helper: classify interest level (values can be full text descriptions)
  function classifyInterest(val) {
    if (!val) return 'unknown';
    const v = val.toLowerCase();
    if (v === 'hot' || v.includes('hot')) return 'hot';
    if (v === 'warm' || v.includes('warm')) return 'warm';
    if (v === 'cold' || v.includes('cold')) return 'cold';
    // Descriptions that indicate interest
    if (v.includes('visit scheduled') || v.includes('interested') || v.includes('immediate')) return 'hot';
    if (v.includes('budget') || v.includes('looking')) return 'warm';
    return 'warm'; // default for leads with some described interest
  }

  // Metrics
  const totalLeads = leads.length;
  const hotLeads = leads.filter(l => classifyInterest(l.interest_level) === 'hot' || (l.stage || '').toLowerCase() === 'hot').length;
  const warmLeads = leads.filter(l => classifyInterest(l.interest_level) === 'warm' && (l.stage || '').toLowerCase() !== 'hot').length;
  const coldLeads = leads.filter(l => classifyInterest(l.interest_level) === 'cold').length;
  const scheduledVisits = siteVisits.length;
  const completedVisits = siteVisits.filter(v => {
    try { return new Date(v.visit_date) < new Date(); } catch { return false; }
  }).length;
  const todayLeads = leads.filter(l => {
    try { return isToday(new Date(l.created_at)); } catch { return false; }
  }).length;

  // Charts data: Leads per day (last 14 days)
  const leadsPerDay = [];
  for (let i = 13; i >= 0; i--) {
    const day = subDays(new Date(), i);
    const dayStr = format(day, 'yyyy-MM-dd');
    const count = leads.filter(l => {
      try { return format(new Date(l.created_at), 'yyyy-MM-dd') === dayStr; } catch { return false; }
    }).length;
    leadsPerDay.push({ date: format(day, 'MMM dd'), leads: count });
  }

  // Visits per week (last 4 weeks simplified as last 28 days in 4 buckets)
  const visitsPerWeek = [];
  for (let w = 3; w >= 0; w--) {
    const start = subDays(new Date(), (w + 1) * 7);
    const end = subDays(new Date(), w * 7);
    const count = siteVisits.filter(v => {
      try {
        const d = new Date(v.visit_date);
        return d >= start && d < end;
      } catch { return false; }
    }).length;
    visitsPerWeek.push({ week: `Week ${4 - w}`, visits: count });
  }

  // Conversion rate (match by phone since site_visit uses phone not lead_id)
  const visitPhones = new Set(siteVisits.map(v => v.phone).filter(Boolean));
  const leadsWithVisit = leads.filter(l => visitPhones.has(l.phone));
  const conversionRate = totalLeads > 0
    ? ((leadsWithVisit.length / totalLeads) * 100).toFixed(1)
    : 0;

  // Interest distribution
  const interestDist = [
    { name: 'Hot', value: hotLeads, color: '#ef4444' },
    { name: 'Warm', value: warmLeads, color: '#f59e0b' },
    { name: 'Cold', value: coldLeads, color: '#3b82f6' },
  ].filter(d => d.value > 0);

  const metrics = [
    { label: 'Total Leads', value: totalLeads, icon: Users, color: 'purple' },
    { label: 'Hot Leads', value: hotLeads, icon: Flame, color: 'red' },
    { label: 'Warm Leads', value: warmLeads, icon: Thermometer, color: 'orange' },
    { label: 'Cold Leads', value: coldLeads, icon: Snowflake, color: 'blue' },
    { label: 'Visits Scheduled', value: scheduledVisits, icon: MapPin, color: 'cyan' },
    { label: 'Visits Completed', value: completedVisits, icon: CheckCircle2, color: 'green' },
    { label: 'Leads Today', value: todayLeads, icon: UserPlus, color: 'purple' },
  ];

  const chartTooltipStyle = {
    backgroundColor: '#1a1c2e',
    border: '1px solid #2a2d3e',
    borderRadius: '8px',
    color: '#f1f5f9',
    fontSize: '0.8rem',
  };

  if (loading) {
    return (<div className="loading-spinner"><div className="spinner" /></div>);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your real estate CRM performance</p>
        </div>
      </div>

      <div className="metric-cards">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="metric-card">
              <div className={`metric-icon ${m.color}`}>
                <Icon size={22} />
              </div>
              <div className="metric-info">
                <div className="metric-label">{m.label}</div>
                <div className="metric-value">{m.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Leads Generated Per Day</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={leadsPerDay}>
              <defs>
                <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Area type="monotone" dataKey="leads" stroke="#6366f1" fill="url(#leadGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Site Visits Per Week</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={visitsPerWeek}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
              <XAxis dataKey="week" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Bar dataKey="visits" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Lead to Site Visit Conversion</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 280 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color: '#10b981', lineHeight: 1 }}>
                {conversionRate}%
              </div>
              <div style={{ color: '#64748b', marginTop: 8, fontSize: '0.85rem' }}>
                {leadsWithVisit.length} of {totalLeads} leads converted
              </div>
              <div style={{
                marginTop: 16,
                width: '200px',
                height: 8,
                background: '#1e2030',
                borderRadius: 999,
                overflow: 'hidden',
              }}>
                <div style={{
                  width: `${conversionRate}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #10b981, #06b6d4)',
                  borderRadius: 999,
                  transition: 'width 1s ease',
                }} />
              </div>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <h3>Lead Distribution by Interest</h3>
          <ResponsiveContainer width="100%" height={280}>
            {interestDist.length > 0 ? (
              <PieChart>
                <Pie
                  data={interestDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {interestDist.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend
                  formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{value}</span>}
                />
              </PieChart>
            ) : (
              <div className="empty-state"><p>No lead data available</p></div>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
