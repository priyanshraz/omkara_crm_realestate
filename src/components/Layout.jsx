import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Search, Bell, Menu } from 'lucide-react';

const pageTitles = {
  '/': 'Dashboard',
  '/leads': 'Leads',
  '/pipeline': 'Lead Pipeline',
  '/chats': 'Chats',
  '/site-visits': 'Site Visits',
  '/follow-ups': 'Follow Ups',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pathBase = '/' + (location.pathname.split('/')[1] || '');
  const title = pageTitles[pathBase] || 'Omakara CRM';

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <header className="header">
          <div className="header-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h2 className="header-title">{title}</h2>
          </div>
          <div className="header-search">
            <Search />
            <input type="text" placeholder="Search leads, contacts, properties..." />
          </div>
          <div className="header-right">
            <button className="header-icon-btn">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="header-avatar">AK</div>
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
