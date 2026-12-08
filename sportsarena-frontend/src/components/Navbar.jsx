import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils/format';

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  function handleSignOut() {
    signOut();
    navigate('/');
  }

  const links = [
    { to: '/arenas', label: 'Arenas' },
    { to: '/tournaments', label: 'Tournaments' },
    ...(user && !isAdmin
      ? [
          { to: '/my-bookings', label: 'My bookings' },
          { to: '/my-registrations', label: 'My registrations' },
        ]
      : []),
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />
        <nav className="nav-links" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="btn btn-ghost btn-sm">
                  <LayoutDashboard size={16} /> Admin panel
                </Link>
              )}
              <div className="user-menu" ref={menuRef}>
                <button type="button" className="user-chip" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
                  <span className="avatar">{initials(user.name)}</span>
                  <span className="user-chip-name">{user.name}</span>
                  <ChevronDown size={16} />
                </button>
                {menuOpen && (
                  <div className="dropdown" role="menu">
                    <div className="dropdown-head">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link to="/profile" role="menuitem" className="dropdown-item">
                      <User size={16} /> Profile
                    </Link>
                    <button type="button" role="menuitem" className="dropdown-item" onClick={handleSignOut}>
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Create account</Link>
            </>
          )}
          <button type="button" className="icon-btn nav-toggle" onClick={() => setDrawerOpen((o) => !o)} aria-label={drawerOpen ? 'Close menu' : 'Open menu'} aria-expanded={drawerOpen}>
            {drawerOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div className="drawer">
          <nav className="container drawer-inner" aria-label="Mobile">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'drawer-link active' : 'drawer-link')}>
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                {isAdmin && <NavLink to="/admin" className="drawer-link">Admin panel</NavLink>}
                <NavLink to="/profile" className="drawer-link">Profile</NavLink>
                <button type="button" className="drawer-link drawer-btn" onClick={handleSignOut}>Sign out</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="drawer-link">Sign in</NavLink>
                <NavLink to="/register" className="drawer-link">Create account</NavLink>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
