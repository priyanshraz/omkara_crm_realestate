import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format, subDays } from 'date-fns';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function Analytics() {
  const [leads, setLeads] = useState([]);
  const [siteVisits, setSiteVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    const [leadsRes, visitsRes] = await Promise.all([
      supabase.from('leads').select('*'),
      supabase.from('site_visit').select('*'),
    ]);
    setLeads(leadsRes.data || []);
    setSiteVisits(visitsRes.data || []);
    setLoading(false);
  }

  const tooltipStyle = {
    backgroundColor: '#1a1c2e',
    border: '1px solid #2a2d3e',
    borderRadius: '8px',
    color: '#f1f5f9',
    fontSize: '0.8rem',
  };

  // 1. Leads per day (last 30 days)
  const leadsPerDay = [];
  for (let i = 29; i >= 0; i--) {
    const day = subDays(new Date(), i);
    const dayStr = format(day, 'yyyy-MM-dd');
    const count = leads.filter(l => {
      try { return format(new Date(l.created_at), 'yyyy-MM-dd') === dayStr; } catch { return false; }
    }).length;
    leadsPerDay.push({ date: format(day, 'MMM dd'), leads: count });
  }

  // 2. Leads by location
  const locationMap = {};
  leads.forEach(l => {
    const loc = l.preferred_location || 'Unknown';
    locationMap[loc] = (locationMap[loc] || 0) + 1;
  });
  const leadsByLocation = Object.entries(locationMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // 3. Leads by budget range
  const budgetMap = {};
  leads.forEach(l => {
    const budget = l.budget_range || 'Not Specified';
    budgetMap[budget] = (budgetMap[budget] || 0) + 1;
  });
  const leadsByBudget = Object.entries(budgetMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // 4. Hot vs Warm vs Cold
  const interestData = [
    { name: 'Hot', value: leads.filter(l => l.interest_level === 'hot').length, color: '#ef4444' },
    { name: 'Warm', value: leads.filter(l => l.interest_level === 'warm').length, color: '#f59e0b' },
    { name: 'Cold', value: leads.filter(l => l.interest_level === 'cold').length, color: '#3b82f6' },
  ].filter(d => d.value > 0);

  // 5. Site visit conversion
  const totalLeads = leads.length;
  const visitPhones = new Set(siteVisits.map(v => v.phone).filter(Boolean));
  const leadsWithVisit = leads.filter(l => visitPhones.has(l.phone)).length;
  const conversionRate = totalLeads > 0 ? ((leadsWithVisit / totalLeads) * 100).toFixed(1) : 0;
  const completedVisits = siteVisits.filter(v => {
    try { return new Date(v.visit_date) < new Date(); } catch { return false; }
  }).length;
  const scheduledVisits = siteVisits.filter(v => {
    try { return new Date(v.visit_date) >= new Date(); } catch { return false; }
  }).length;

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>Insights and performance metrics</p>
        </div>
      </div>

      {/* Top metrics */}
      <div className="metric-cards">
        <div className="metric-card">
          <div className="metric-info">
            <div className="metric-label">Total Leads</div>
            <div className="metric-value">{totalLeads}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-info">
            <div className="metric-label">Leads with Visits</div>
            <div className="metric-value">{leadsWithVisit}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-info">
            <div className="metric-label">Conversion Rate</div>
            <div className="metric-value" style={{ color: 'var(--success)' }}>{conversionRate}%</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-info">
            <div className="metric-label">Completed Visits</div>
            <div className="metric-value">{completedVisits}</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Leads per day */}
        <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
          <h3>Leads Generated Per Day (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={leadsPerDay}>
              <defs>
                <linearGradient id="analyticsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={10} interval={4} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="leads" stroke="#6366f1" fill="url(#analyticsGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Leads by location */}
        <div className="chart-card">
          <h3>Leads by Location</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={leadsByLocation} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={11} width={100} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#06b6d4" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Leads by budget */}
        <div className="chart-card">
          <h3>Leads by Budget Range</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={leadsByBudget}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-30} textAnchor="end" height={60} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Interest distribution */}
        <div className="chart-card">
          <h3>Hot vs Warm vs Cold Leads</h3>
          <ResponsiveContainer width="100%" height={300}>
            {interestData.length > 0 ? (
              <PieChart>
                <Pie
                  data={interestData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {interestData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{value}</span>} />
              </PieChart>
            ) : (
              <div className="empty-state"><p>No data available</p></div>
            )}
          </ResponsiveContainer>
        </div>

        {/* Conversion funnel */}
        <div className="chart-card">
          <h3>Site Visit Conversion Funnel</h3>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 300, gap: 16 }}>
            <div style={{
              width: '100%', maxWidth: 300, padding: '16px 24px',
              background: 'var(--primary-glow)', borderRadius: 'var(--radius-md)',
              textAlign: 'center', fontSize: '0.9rem', color: 'var(--primary-light)'
            }}>
              <div style={{ fontWeight: 700, fontSize: '1.5rem' }}>{totalLeads}</div>
              <div>Total Leads</div>
            </div>
            <div style={{ color: 'var(--text-muted)' }}>↓</div>
            <div style={{
              width: '80%', maxWidth: 260, padding: '16px 24px',
              background: 'var(--info-bg)', borderRadius: 'var(--radius-md)',
              textAlign: 'center', fontSize: '0.9rem', color: 'var(--info)'
            }}>
              <div style={{ fontWeight: 700, fontSize: '1.5rem' }}>{scheduledVisits + completedVisits}</div>
              <div>Site Visits</div>
            </div>
            <div style={{ color: 'var(--text-muted)' }}>↓</div>
            <div style={{
              width: '60%', maxWidth: 220, padding: '16px 24px',
              background: 'var(--success-bg)', borderRadius: 'var(--radius-md)',
              textAlign: 'center', fontSize: '0.9rem', color: 'var(--success)'
            }}>
              <div style={{ fontWeight: 700, fontSize: '1.5rem' }}>{completedVisits}</div>
              <div>Completed Visits</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
