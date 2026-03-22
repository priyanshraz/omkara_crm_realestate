import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Phone, MessageSquare, Calendar, AlertCircle } from 'lucide-react';
import { format, isToday, isBefore, startOfDay, parseISO } from 'date-fns';

export default function FollowUps() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchLeads(); }, []);

  async function fetchLeads() {
    setLoading(true);
    const { data } = await supabase.from('leads').select('*').not('next_followup_date', 'is', null);
    setLeads(data || []);
    setLoading(false);
  }

  const today = startOfDay(new Date());

  // Filter leads where followup is today or overdue
  const followUpLeads = leads.filter(l => {
    try {
      const fDate = startOfDay(parseISO(l.next_followup_date));
      return fDate <= today;
    } catch {
      return false;
    }
  }).sort((a, b) => {
    try {
      return parseISO(a.next_followup_date) - parseISO(b.next_followup_date);
    } catch { return 0; }
  });

  const overdueCount = followUpLeads.filter(l => {
    try { return isBefore(startOfDay(parseISO(l.next_followup_date)), today); } catch { return false; }
  }).length;

  const todayCount = followUpLeads.filter(l => {
    try { return isToday(parseISO(l.next_followup_date)); } catch { return false; }
  }).length;

  function formatDate(d) {
    if (!d) return '-';
    try { return format(parseISO(d), 'MMM dd, yyyy'); } catch { return d; }
  }

  function formatBadgeClass(val) {
    if (!val) return '';
    return val.replace(/_/g, '-').replace(/\s+/g, '-').toLowerCase();
  }

  function formatStageLabel(stage) {
    if (!stage) return '-';
    return stage.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function isOverdue(d) {
    try { return isBefore(startOfDay(parseISO(d)), today); } catch { return false; }
  }

  async function reschedule(leadId) {
    const newDate = prompt('Enter new follow-up date (YYYY-MM-DD):');
    if (newDate) {
      await supabase.from('leads').update({ next_followup_date: newDate }).eq('id', leadId);
      fetchLeads();
    }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Follow Ups</h1>
          <p>Leads requiring follow-up today or overdue</p>
        </div>
      </div>

      <div className="metric-cards" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="metric-card">
          <div className="metric-icon orange">
            <Calendar size={22} />
          </div>
          <div className="metric-info">
            <div className="metric-label">Due Today</div>
            <div className="metric-value">{todayCount}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon red">
            <AlertCircle size={22} />
          </div>
          <div className="metric-info">
            <div className="metric-label">Overdue</div>
            <div className="metric-value">{overdueCount}</div>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>Follow Up Queue ({followUpLeads.length})</h3>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Interest Level</th>
                <th>Stage</th>
                <th>Follow Up Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {followUpLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    No follow-ups pending
                  </td>
                </tr>
              ) : (
                followUpLeads.map(lead => (
                  <tr key={lead.id}>
                    <td
                      style={{ fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                    >
                      {lead.name || '-'}
                    </td>
                    <td>{lead.phone || '-'}</td>
                    <td>
                      <span className={`badge ${formatBadgeClass(lead.interest_level)}`}>
                        {lead.interest_level || '-'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${formatBadgeClass(lead.stage)}`}>
                        {formatStageLabel(lead.stage)}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: isOverdue(lead.next_followup_date) ? 'var(--danger)' : 'var(--text-primary)', fontWeight: 500 }}>
                        {formatDate(lead.next_followup_date)}
                      </span>
                      {isOverdue(lead.next_followup_date) && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--danger)', marginLeft: 6 }}>OVERDUE</span>
                      )}
                    </td>
                    <td>
                      {isOverdue(lead.next_followup_date) ? (
                        <span className="badge hot">Overdue</span>
                      ) : (
                        <span className="badge scheduled">Due Today</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => window.open(`tel:${lead.phone}`, '_self')}
                          title="Call"
                        >
                          <Phone size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => navigate('/chats')}
                          title="Open Chat"
                        >
                          <MessageSquare size={14} />
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => reschedule(lead.id)}
                          title="Reschedule"
                        >
                          <Calendar size={14} /> Reschedule
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
