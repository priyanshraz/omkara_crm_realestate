import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { format } from 'date-fns';

export default function SiteVisits() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    const { data } = await supabase.from('site_visit').select('*').order('visit_date', { ascending: false });
    setVisits(data || []);
    setLoading(false);
  }

  function formatDate(d) {
    if (!d) return '-';
    try { return format(new Date(d), 'MMM dd, yyyy'); } catch { return d; }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Site Visits</h1>
          <p>Track and manage all property site visits</p>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {visits.length} total visits
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h3>All Site Visits</h3>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Phone</th>
                <th>Project Name</th>
                <th>Visit Date</th>
                <th>Visit Time</th>
                <th>Purpose</th>
                <th>Budget</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {visits.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    No site visits found
                  </td>
                </tr>
              ) : (
                visits.map(visit => (
                  <tr key={visit.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{visit.name || '-'}</td>
                    <td>{visit.phone || '-'}</td>
                    <td>{visit.project_name || '-'}</td>
                    <td>{formatDate(visit.visit_date)}</td>
                    <td>{visit.visit_time || '-'}</td>
                    <td>{visit.purpose || '-'}</td>
                    <td>{visit.budget || '-'}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {visit.chat_summary || '-'}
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
