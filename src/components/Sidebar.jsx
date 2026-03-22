import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Kanban,
  MessageSquare,
  MapPin,
  Clock,
  BarChart3,
  Settings,
  ChevronLeft,
} from 'lucide-react';

const navItems = [
  { label: 'MAIN', type: 'section' },
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/leads', label: 'Leads', icon: Users },
  { path: '/pipeline', label: 'Lead Pipeline', icon: Kanban },
  { label: 'COMMUNICATION', type: 'section' },
  { path: '/chats', label: 'Chats', icon: MessageSquare },
  { label: 'ACTIVITIES', type: 'section' },
  { path: '/site-visits', label: 'Site Visits', icon: MapPin },
  { path: '/follow-ups', label: 'Follow Ups', icon: Clock },
  { label: 'INSIGHTS', type: 'section' },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { label: 'SYSTEM', type: 'section' },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">O</div>
          <span className="logo-text">Omakara CRM</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if (item.type === 'section') {
              return (
                <div key={i} className="sidebar-section-label">
                  {item.label}
                </div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
                end={item.path === '/'}
                onClick={onClose}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
