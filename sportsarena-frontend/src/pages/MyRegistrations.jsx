import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardX, Phone, User, Users } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { PageLoader } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getMyRegistrations } from '../services/tournamentService';
import { formatDateTime } from '../utils/format';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function MyRegistrations() {
  useDocumentTitle('My tournament registrations');
  const { data, loading, error, reload } = useAsync(() => getMyRegistrations(), []);
  const [filter, setFilter] = useState('ALL');

  const counts = useMemo(() => {
    const c = { ALL: (data || []).length };
    (data || []).forEach((r) => {
      c[r.status] = (c[r.status] || 0) + 1;
    });
    return c;
  }, [data]);
  const visible = (data || []).filter((r) => filter === 'ALL' || r.status === filter);

  return (
    <div className="container page">
      <PageHeader
        title="My tournament registrations"
        subtitle="See whether each team has been approved by the organisers."
        actions={<Link to="/tournaments" className="btn btn-primary">Find tournaments</Link>}
      />

      {loading && !data ? (
        <PageLoader label="Loading registrations" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Your registrations could not be loaded" />
      ) : data.length === 0 ? (
        <EmptyState
          icon={ClipboardX}
          title="No registrations yet"
          message="Register a team for a tournament and its approval status will show up here."
          action={<Link to="/tournaments" className="btn btn-primary">Browse tournaments</Link>}
        />
      ) : (
        <>
          <div className="tabs" role="tablist" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" role="tab" aria-selected={filter === f.key} className={`tab ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>
                {f.label} <span className="tab-count">{counts[f.key] || 0}</span>
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <EmptyState icon={ClipboardX} title="Nothing in this view" message="No registrations have this status." />
          ) : (
            <ul className="registration-list">
              {visible.map((r) => (
                <li key={r.id} className="registration-card">
                  <div className="registration-top">
                    <Link to={`/tournaments/${r.tournamentId}`} className="registration-title">{r.tournamentName}</Link>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="registration-team">{r.teamName}</p>
                  <ul className="tournament-facts">
                    <li><Users size={15} /> {r.teamSize} players</li>
                    <li><User size={15} /> Captain: {r.captainName}</li>
                    <li><Phone size={15} /> {r.contactNumber}</li>
                  </ul>
                  <p className="muted small">Registered {formatDateTime(r.registeredAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
