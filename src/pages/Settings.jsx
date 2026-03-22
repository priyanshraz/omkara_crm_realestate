import { useState } from 'react';
import { Users, BarChart3, Clock, Flame, Plus, Trash2, Edit2 } from 'lucide-react';

const defaultTeam = [
  { id: 1, name: 'Arun Kumar', role: 'Sales Manager', active: true },
  { id: 2, name: 'Priya Sharma', role: 'Sales Executive', active: true },
  { id: 3, name: 'Rahul Singh', role: 'Sales Executive', active: true },
  { id: 4, name: 'Sneha Patel', role: 'Team Lead', active: false },
];

const defaultStages = [
  'New Lead', 'Contacted', 'Interested', 'Site Visit Scheduled', 'Negotiation', 'Closed', 'Lost',
];

const defaultFollowUpRules = [
  { id: 1, label: 'Follow up after initial contact', days: 2, active: true },
  { id: 2, label: 'Follow up after site visit', days: 1, active: true },
  { id: 3, label: 'Follow up after negotiation', days: 3, active: true },
  { id: 4, label: 'Re-engage cold leads', days: 14, active: false },
];

const defaultInterestLevels = [
  { id: 'hot', label: 'Hot', description: 'Highly interested, ready to move forward', color: '#ef4444' },
  { id: 'warm', label: 'Warm', description: 'Interested but needs more info', color: '#f59e0b' },
  { id: 'cold', label: 'Cold', description: 'Low interest or not responding', color: '#3b82f6' },
];

export default function Settings() {
  const [team, setTeam] = useState(defaultTeam);
  const [stages] = useState(defaultStages);
  const [followUpRules, setFollowUpRules] = useState(defaultFollowUpRules);
  const [interestLevels] = useState(defaultInterestLevels);

  function toggleTeamMember(id) {
    setTeam(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  }

  function toggleRule(id) {
    setFollowUpRules(prev => prev.map(r => r.id === id ? { ...r, active: !r.active } : r));
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Configure your CRM preferences</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Sales Team Members */}
        <div className="settings-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <Users size={18} /> Sales Team Members
            </h3>
            <button className="btn btn-primary btn-sm">
              <Plus size={14} /> Add
            </button>
          </div>
          {team.map(member => (
            <div key={member.id} className="settings-item">
              <div>
                <div className="settings-item-value">{member.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{member.role}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <label className="toggle">
                  <input type="checkbox" checked={member.active} onChange={() => toggleTeamMember(member.id)} />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>
          ))}
        </div>

        {/* Lead Stages */}
        <div className="settings-section">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={18} /> Lead Stages
          </h3>
          {stages.map((stage, i) => (
            <div key={i} className="settings-item">
              <div className="settings-item-value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: `hsl(${(i * 51) % 360}, 70%, 60%)`,
                }} />
                {stage}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Step {i + 1}</div>
            </div>
          ))}
        </div>

        {/* Follow-up Rules */}
        <div className="settings-section">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} /> Follow-up Rules
          </h3>
          {followUpRules.map(rule => (
            <div key={rule.id} className="settings-item">
              <div>
                <div className="settings-item-value">{rule.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  After {rule.days} day{rule.days !== 1 ? 's' : ''}
                </div>
              </div>
              <label className="toggle">
                <input type="checkbox" checked={rule.active} onChange={() => toggleRule(rule.id)} />
                <span className="toggle-slider" />
              </label>
            </div>
          ))}
        </div>

        {/* Interest Level Definitions */}
        <div className="settings-section">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Flame size={18} /> Interest Level Definitions
          </h3>
          {interestLevels.map(level => (
            <div key={level.id} className="settings-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{
                  width: 12, height: 12, borderRadius: '50%', background: level.color,
                }} />
                <div>
                  <div className="settings-item-value">{level.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{level.description}</div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm">
                <Edit2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
