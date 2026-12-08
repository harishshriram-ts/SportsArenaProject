import { useNavigate, Link } from 'react-router-dom';
import { CalendarCheck, ClipboardList, LogOut, Mail, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { getMyBookings } from '../services/bookingService';
import { getMyRegistrations } from '../services/tournamentService';
import { initials } from '../utils/format';

export default function Profile() {
  useDocumentTitle('Profile');
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  // Summary counts are a convenience; if they fail the page still works.
  const bookings = useAsync(() => (isAdmin ? Promise.resolve(null) : getMyBookings()), [isAdmin]);
  const registrations = useAsync(() => (isAdmin ? Promise.resolve(null) : getMyRegistrations()), [isAdmin]);

  const activeBookings = (bookings.data || []).filter((b) => b.status !== 'CANCELLED').length;
  const countText = (state, value) => (state.loading ? '...' : state.error ? '-' : value);

  return (
    <div className="container page page-narrow">
      <PageHeader title="Your profile" subtitle="Your account details and a quick summary of your activity." />

      <section className="panel profile-card">
        <span className="avatar avatar-lg">{initials(user.name)}</span>
        <div className="profile-info">
          <h2>{user.name}</h2>
          <p><Mail size={16} /> {user.email}</p>
          <p><ShieldCheck size={16} /> <StatusBadge status={user.role} /></p>
        </div>
      </section>

      {isAdmin ? (
        <section className="panel">
          <h2>Admin tools</h2>
          <p className="muted">Manage arenas, bookings, tournaments and users from the admin panel.</p>
          <Link to="/admin" className="btn btn-primary">Open admin panel</Link>
        </section>
      ) : (
        <div className="stat-pair">
          <Link to="/my-bookings" className="stat-link">
            <CalendarCheck size={22} />
            <strong>{countText(bookings, activeBookings)}</strong>
            <span>Active bookings</span>
          </Link>
          <Link to="/my-registrations" className="stat-link">
            <ClipboardList size={22} />
            <strong>{countText(registrations, (registrations.data || []).length)}</strong>
            <span>Tournament registrations</span>
          </Link>
        </div>
      )}

      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          signOut();
          navigate('/');
        }}
      >
        <LogOut size={17} /> Sign out
      </button>
    </div>
  );
}
