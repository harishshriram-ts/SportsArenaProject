import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Trophy } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { SkeletonGrid } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import TournamentCard from '../components/TournamentCard';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { listTournaments } from '../services/tournamentService';
import { uniqueSports } from '../utils/sports';
import { pluralize } from '../utils/format';

export default function Tournaments() {
  useDocumentTitle('Tournaments');
  const { isAdmin } = useAuth();
  const { data, loading, error, reload } = useAsync(() => listTournaments(), []);
  const [q, setQ] = useState('');
  const [sport, setSport] = useState('');
  const [status, setStatus] = useState('');

  const sports = useMemo(() => uniqueSports(data || []), [data]);
  const statuses = useMemo(() => [...new Set((data || []).map((t) => t.status).filter(Boolean))], [data]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data || [])
      .filter((t) => !term || [t.name, t.location, t.sportType].some((v) => v && v.toLowerCase().includes(term)))
      .filter((t) => !sport || t.sportType === sport)
      .filter((t) => !status || t.status === status)
      .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  }, [data, q, sport, status]);

  const filtered = Boolean(q || sport || status);

  return (
    <div className="container page">
      <PageHeader
        title="Tournaments"
        subtitle="Find a competition, register your team and follow your approval status."
        actions={isAdmin ? <Link to="/admin/tournaments" className="btn btn-primary">Manage tournaments</Link> : <Link to="/my-registrations" className="btn btn-ghost">My registrations</Link>}
      />

      <div className="filters">
        <label className="filter filter-grow">
          <span>Search</span>
          <div className="input-icon">
            <Search size={17} />
            <input type="search" placeholder="Tournament, sport or location" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </label>
        <label className="filter">
          <span>Sport</span>
          <select value={sport} onChange={(e) => setSport(e.target.value)}>
            <option value="">All sports</option>
            {sports.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="filter">
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            {statuses.map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </select>
        </label>
      </div>

      {loading && !data ? (
        <SkeletonGrid count={3} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Tournaments could not be loaded" />
      ) : results.length === 0 ? (
        <EmptyState
          icon={filtered ? SlidersHorizontal : Trophy}
          title={filtered ? 'No tournaments match these filters' : 'No tournaments scheduled'}
          message={filtered ? 'Try clearing a filter or searching for something else.' : 'New tournaments will appear here as soon as they are announced.'}
        />
      ) : (
        <>
          <p className="result-count">{pluralize(results.length, 'tournament')}</p>
          <div className="card-grid">
            {results.map((t) => <TournamentCard key={t.id} tournament={t} />)}
          </div>
        </>
      )}
    </div>
  );
}
