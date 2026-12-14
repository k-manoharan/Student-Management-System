import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  UserPlus,
  FileSpreadsheet,
  History,
  Search,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '../common';
import GlobalSearchModal from '../common/GlobalSearchModal';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/register', label: 'Register', icon: UserPlus },
  { to: '/import-export', label: 'Import/Export', icon: FileSpreadsheet },
  { to: '/activity', label: 'Activity', icon: History },
];

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();

  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app-shell">
      <div className="floating-nav-wrap">
        <header className="floating-nav">
          <NavLink to="/" className="brand-mark" onClick={closeMobile}>
            <img
              src="/assets/AcademicEnroll Ribbon Logo.png"
              alt="AcademicEnroll"
              style={{ height: '42px', width: 'auto', borderRadius: '8px', objectFit: 'contain' }}
            />
          </NavLink>

          <nav className="floating-nav-links" aria-label="Main Navigation" style={{ overflowX: 'auto' }}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`.trim()
                  }
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="nav-actions">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search (Ctrl+K)"
            >
              <Search size={14} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Ctrl+K</span>
            </Button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </header>

        <nav
          className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}
          aria-label="Mobile Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`.trim()
                }
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <main className="main-content">
        <Outlet />
      </main>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
