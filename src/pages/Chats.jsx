import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Search, ArrowLeft } from 'lucide-react';
import { format, isToday, isAfter, subDays } from 'date-fns';

export default function Chats() {
  const [leads, setLeads] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedPhone, setSelectedPhone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const messagesEndRef = useRef(null);

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedPhone, messages]);

  async function fetchData() {
    setLoading(true);
    const [leadsRes, msgsRes] = await Promise.all([
      supabase.from('leads').select('*'),
      supabase.from('messages').select('*').order('created_at', { ascending: true }),
    ]);
    setLeads(leadsRes.data || []);
    setMessages(msgsRes.data || []);
    setLoading(false);
  }

  // Group messages by phone number
  const msgByPhone = {};
  messages.forEach(m => {
    if (!msgByPhone[m.phone]) msgByPhone[m.phone] = [];
    msgByPhone[m.phone].push(m);
  });

  // Build chat contacts: unique phones from messages, matched with leads
  const chatPhones = Object.keys(msgByPhone);
  let chatContacts = chatPhones.map(phone => {
    const lead = leads.find(l => l.phone === phone);
    return {
      phone,
      name: lead?.name || phone,
      lead,
      messages: msgByPhone[phone],
    };
  });

  // Apply search
  if (search) {
    const q = search.toLowerCase();
    chatContacts = chatContacts.filter(c =>
      c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  }

  // Apply filter
  if (filter === 'today') {
    chatContacts = chatContacts.filter(c =>
      c.messages.some(m => { try { return isToday(new Date(m.created_at)); } catch { return false; } })
    );
  } else if (filter === 'recent') {
    const threeDaysAgo = subDays(new Date(), 3);
    chatContacts = chatContacts.filter(c =>
      c.messages.some(m => { try { return isAfter(new Date(m.created_at), threeDaysAgo); } catch { return false; } })
    );
  } else if (filter === 'active') {
    chatContacts = chatContacts.filter(c =>
      c.lead && c.lead.stage && !['closed', 'lost'].includes(c.lead.stage.toLowerCase())
    );
  }

  // Sort by last message time
  chatContacts.sort((a, b) => {
    const aLast = a.messages.slice(-1)[0]?.created_at || '';
    const bLast = b.messages.slice(-1)[0]?.created_at || '';
    return bLast.localeCompare(aLast);
  });

  const selectedContact = chatContacts.find(c => c.phone === selectedPhone);
  const selectedMessages = selectedContact?.messages || [];

  function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  function formatTime(d) {
    if (!d) return '';
    try { return format(new Date(d), 'hh:mm a'); } catch { return ''; }
  }

  function formatMsgDate(d) {
    if (!d) return '';
    try { return format(new Date(d), 'MMM dd, hh:mm a'); } catch { return ''; }
  }

  function getLastMessage(msgs) {
    if (!msgs || msgs.length === 0) return '';
    const last = msgs[msgs.length - 1].message || '';
    return last.slice(0, 45) + (last.length > 45 ? '...' : '');
  }

  function getLastTime(msgs) {
    if (!msgs || msgs.length === 0) return '';
    return formatTime(msgs[msgs.length - 1].created_at);
  }

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Chats</h1>
          <p>WhatsApp conversation history</p>
        </div>
      </div>

      <div className={`chat-layout ${selectedPhone ? 'chat-open' : ''}`}>
        {/* Chat List */}
        <div className="chat-list">
          <div className="chat-list-header">
            <h3>Conversations</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <div className="table-search" style={{ flex: 1, minWidth: 120 }}>
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="today">Today</option>
                <option value="recent">Recent</option>
                <option value="active">Active Leads</option>
              </select>
            </div>
          </div>
          <div className="chat-list-body">
            {chatContacts.length === 0 ? (
              <div className="empty-state" style={{ padding: 32 }}><p>No conversations found</p></div>
            ) : (
              chatContacts.map(contact => (
                <div
                  key={contact.phone}
                  className={`chat-list-item ${selectedPhone === contact.phone ? 'active' : ''}`}
                  onClick={() => setSelectedPhone(contact.phone)}
                >
                  <div className="chat-avatar">{getInitials(contact.name)}</div>
                  <div className="chat-list-info">
                    <div className="chat-list-name">{contact.name || 'Unknown'}</div>
                    <div className="chat-list-preview">{getLastMessage(contact.messages)}</div>
                  </div>
                  <span className="chat-list-time">{getLastTime(contact.messages)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Window */}
        {selectedContact ? (
          <div className="chat-window">
            <div className="chat-window-header">
              <div className="chat-avatar">{getInitials(selectedContact.name)}</div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                  {selectedContact.name || 'Unknown'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {selectedContact.phone || ''}
                </div>
              </div>
            </div>
            <div className="chat-messages">
              {selectedMessages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.sender === 'user' ? 'customer' : 'agent'}`}>
                  <div>{msg.message}</div>
                  <div className="chat-message-time">{formatMsgDate(msg.created_at)}</div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        ) : (
          <div className="chat-empty">
            Select a conversation to view messages
          </div>
        )}
      </div>
    </div>
  );
}
