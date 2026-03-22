import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [interestFilter, setInterestFilter] = useState('');
  const [sortField, setSortField] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    setLoading(true);
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
    setLeads(data || []);
    setLoading(false);
  }

  function handleSort(field) {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  }

  const filtered = leads
    .filter(l => {
      if (search) {
        const q = search.toLowerCase();
        const nameMatch = (l.name || '').toLowerCase().includes(q);
        const phoneMatch = (l.phone || '').toLowerCase().includes(q);
        if (!nameMatch && !phoneMatch) return false;
      }
      if (stageFilter && l.stage !== stageFilter) return false;
      if (interestFilter && l.interest_level !== interestFilter) return false;
      return true;
    })
    .sort((a, b) => {
      const av = a[sortField] || '';
      const bv = b[sortField] || '';
      const cmp = String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const stages = ['new_lead', 'contacted', 'interested', 'site_visit_scheduled', 'negotiation', 'closed', 'lost'];
  const interests = ['hot', 'warm', 'cold'];

  function formatBadgeClass(val) {
    if (!val) return '';
    return val.replace(/_/g, '-').replace(/\s+/g, '-').toLowerCase();
  }

  function formatStageLabel(stage) {
    if (!stage) return '-';
    return stage.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    try { return format(new Date(dateStr), 'MMM dd, yyyy'); } catch { return dateStr; }
  }

  function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    try { return format(new Date(dateStr), 'MMM dd, hh:mm a'); } catch { return dateStr; }
  }

  if (loading) {
    return <div className="loading-spinner"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Leads</h1>
          <p>Manage and track all your leads</p>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {filtered.length} lead{filtered.length !== 1 ? 's' : ''} found
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>All Leads</h3>
          <div className="table-actions">
            <div className="table-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search name or phone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select
              className="filter-select"
              value={stageFilter}
              onChange={e => setStageFilter(e.target.value)}
            >
              <option value="">All Stages</option>
              {stages.map(s => <option key={s} value={s}>{formatStageLabel(s)}</option>)}
            </select>
            <select
              className="filter-select"
              value={interestFilter}
              onChange={e => setInterestFilter(e.target.value)}
            >
              <option value="">All Interest</option>
              {interests.map(i => <option key={i} value={i}>{i.charAt(0).toUpperCase() + i.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th onClick={() => handleSort('name')}>Name <ArrowUpDown size={12} /></th>
                <th>Phone</th>
                <th>Property Type</th>
                <th>Budget</th>
                <th>Location</th>
                <th onClick={() => handleSort('interest_level')}>Interest <ArrowUpDown size={12} /></th>
                <th onClick={() => handleSort('stage')}>Stage <ArrowUpDown size={12} /></th>
                <th>Next Follow Up</th>
                <th>Last Message</th>
                <th onClick={() => handleSort('created_at')}>Created <ArrowUpDown size={12} /></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    No leads found
                  </td>
                </tr>
              ) : (
                filtered.map(lead => (
                  <tr
                    key={lead.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/leads/${lead.id}`)}
                  >
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lead.name || '-'}</td>
                    <td>{lead.phone || '-'}</td>
                    <td>{lead.property_type || '-'}</td>
                    <td>{lead.budget_range || '-'}</td>
                    <td>{lead.preferred_location || '-'}</td>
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
                    <td>{formatDate(lead.next_followup_date)}</td>
                    <td>{formatDateTime(lead.last_message_at)}</td>
                    <td>{formatDate(lead.created_at)}</td>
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
