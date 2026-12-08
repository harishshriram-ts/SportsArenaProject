import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  ClipboardList,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Trophy,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils/format';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/arenas', label: 'Arenas', icon: Warehouse },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/tournaments', label: 'Tournaments', icon: Trophy },
  { to: '/admin/registrations', label: 'Registrations', icon: ClipboardList },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-main">Skip to content</a>
      <header className="admin-topbar">
        <button type="button" className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Logo to="/admin" />
      </header>

      {open && <div className="admin-scrim" onClick={() => setOpen(false)} />}

      <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
        <div className="admin-brand">
          <Logo to="/admin" />
          <span className="chip">Admin</span>
        </div>
        <nav className="admin-nav" aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'admin-link active' : 'admin-link')}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <NavLink to="/" className="admin-link">
            <Globe size={18} /> View public site
          </NavLink>
          <div className="admin-user">
            <span className="avatar">{initials(user?.name)}</span>
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button
            type="button"
            className="admin-link admin-signout"
            onClick={() => {
              signOut();
              navigate('/login');
            }}
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main" id="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
