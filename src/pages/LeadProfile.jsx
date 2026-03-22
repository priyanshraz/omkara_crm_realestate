import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Save, MessageSquare, MapPin, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export default function LeadProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [messages, setMessages] = useState([]);
  const [siteVisits, setSiteVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editStage, setEditStage] = useState('');
  const [editInterest, setEditInterest] = useState('');
  const [editFollowUp, setEditFollowUp] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  async function fetchData() {
    setLoading(true);
    // First get the lead
    const leadRes = await supabase.from('leads').select('*').eq('id', id).single();
    const l = leadRes.data;
    setLead(l);
    
    if (l) {
      // Fetch messages by phone and site visits by phone or lead_id
      const [msgRes, visitRes] = await Promise.all([
        l.phone ? supabase.from('messages').select('*').eq('phone', l.phone).order('created_at', { ascending: true }) : { data: [] },
        supabase.from('site_visit').select('*').or(`phone.eq.${l.phone},lead_id.eq.${l.id}`),
      ]);
      setMessages(msgRes.data || []);
      setSiteVisits(visitRes.data || []);
      setEditStage(l.stage || '');
      setEditInterest(l.interest_level || '');
      setEditFollowUp(l.next_followup_date || '');
    }
    setLoading(false);
  }

  async function handleSave() {
    setSaving(true);
    await supabase.from('leads').update({
      stage: editStage,
      interest_level: editInterest,
      next_followup_date: editFollowUp || null,
    }).eq('id', id);
    setSaving(false);
    fetchData();
  }

  function formatDate(d) {
    if (!d) return '-';
    try { return format(new Date(d), 'MMM dd, yyyy'); } catch { return d; }
  }

  function formatDateTime(d) {
    if (!d) return '-';
    try { return format(new Date(d), 'MMM dd, yyyy hh:mm a'); } catch { return d; }
  }

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!lead) return <div className="empty-state"><p>Lead not found</p></div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-ghost btn-icon" onClick={() => navigate('/leads')}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1>{lead.name || 'Unnamed Lead'}</h1>
            <p>{lead.phone || ''}</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="profile-layout">
        {/* Lead Information */}
        <div className="profile-section">
          <h3>Lead Information</h3>
          <div className="profile-field">
            <span className="profile-field-label">Name</span>
            <span className="profile-field-value">{lead.name || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Phone</span>
            <span className="profile-field-value">{lead.phone || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Property Type</span>
            <span className="profile-field-value">{lead.property_type || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Budget Range</span>
            <span className="profile-field-value">{lead.budget_range || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Preferred Location</span>
            <span className="profile-field-value">{lead.preferred_location || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Timeline</span>
            <span className="profile-field-value">{lead.timeline || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Chat Summary</span>
            <span className="profile-field-value">{lead.chat_summary || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Site Visit Status</span>
            <span className="profile-field-value">{lead.site_visit_status || '-'}</span>
          </div>
          <div className="profile-field">
            <span className="profile-field-label">Created</span>
            <span className="profile-field-value">{formatDateTime(lead.created_at)}</span>
          </div>
        </div>

        {/* Editable Fields */}
        <div className="profile-section">
          <h3>Update Lead</h3>
          <div className="form-group">
            <label>Stage</label>
            <input
              type="text"
              className="form-input"
              value={editStage}
              onChange={e => setEditStage(e.target.value)}
              placeholder="e.g. Hot, Contacted, Interested, Negotiation"
            />
          </div>
          <div className="form-group">
            <label>Interest Level / Notes</label>
            <textarea
              className="form-input"
              value={editInterest}
              onChange={e => setEditInterest(e.target.value)}
              placeholder="Interest level description"
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div className="form-group">
            <label>Next Follow Up Date</label>
            <input
              type="date"
              className="form-input"
              value={editFollowUp}
              onChange={e => setEditFollowUp(e.target.value)}
            />
          </div>
        </div>

        {/* Chat History */}
        <div className="profile-section">
          <h3><MessageSquare size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />Conversation History</h3>
          {messages.length === 0 ? (
            <div className="empty-state"><p>No messages found</p></div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`chat-message ${msg.sender === 'user' ? 'customer' : 'agent'}`}
                  style={{ maxWidth: '85%' }}
                >
                  <div>{msg.message}</div>
                  <div className="chat-message-time">{formatDateTime(msg.created_at)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Site Visit Details */}
        <div className="profile-section">
          <h3><MapPin size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />Site Visit Details</h3>
          {siteVisits.length === 0 ? (
            <div className="empty-state"><p>No site visits scheduled</p></div>
          ) : (
            siteVisits.map((v, i) => (
              <div key={i} style={{ marginBottom: 12, padding: 12, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                <div className="profile-field">
                  <span className="profile-field-label">Project</span>
                  <span className="profile-field-value">{v.project_name || '-'}</span>
                </div>
                <div className="profile-field">
                  <span className="profile-field-label">Date</span>
                  <span className="profile-field-value">{formatDate(v.visit_date)}</span>
                </div>
                <div className="profile-field">
                  <span className="profile-field-label">Time</span>
                  <span className="profile-field-value">{v.visit_time || '-'}</span>
                </div>
                <div className="profile-field">
                  <span className="profile-field-label">Purpose</span>
                  <span className="profile-field-value">{v.purpose || '-'}</span>
                </div>
                <div className="profile-field">
                  <span className="profile-field-label">Budget</span>
                  <span className="profile-field-value">{v.budget || '-'}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
