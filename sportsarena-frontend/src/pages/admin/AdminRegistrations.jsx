import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ClipboardX, X } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { PageLoader, Spinner } from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { getTournamentRegistrations, listTournaments, updateRegistrationStatus } from '../../services/tournamentService';
import { getErrorMessage } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';

const FILTERS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'];

export default function AdminRegistrations() {
  useDocumentTitle('Tournament registrations');
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tournamentId = params.get('tournament') || '';
  const [filter, setFilter] = useState('ALL');
  const [busy, setBusy] = useState(null);

  const tournaments = useAsync(() => listTournaments(), []);

  // Default to the first tournament once the list is known.
  useEffect(() => {
    if (!tournamentId && tournaments.data?.length) {
      setParams({ tournament: String(tournaments.data[0].id) }, { replace: true });
    }
  }, [tournamentId, tournaments.data, setParams]);

  const regs = useAsync(() => (tournamentId ? getTournamentRegistrations(tournamentId) : Promise.resolve([])), [tournamentId]);
  const selected = (tournaments.data || []).find((t) => String(t.id) === tournamentId);

  const counts = useMemo(() => {
    const c = { ALL: (regs.data || []).length };
    (regs.data || []).forEach((r) => {
      c[r.status] = (c[r.status] || 0) + 1;
    });
    return c;
  }, [regs.data]);
  const visible = (regs.data || []).filter((r) => filter === 'ALL' || r.status === filter);

  async function setStatus(r, status) {
    setBusy(`${r.id}:${status}`);
    try {
      // PUT /tournament-registrations/admin/{id}/status?status=APPROVED|REJECTED
      const updated = await updateRegistrationStatus(r.id, status);
      regs.setData((list) => (list || []).map((x) => (x.id === updated.id ? updated : x)));
      toast.success(`${r.teamName} ${status === 'APPROVED' ? 'approved' : 'rejected'}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'We could not update this registration.'));
      regs.reload();
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader title="Tournament registrations" subtitle="Review teams and approve or reject their entries." />

      {tournaments.loading && !tournaments.data ? (
        <PageLoader label="Loading tournaments" />
      ) : tournaments.error ? (
        <ErrorState error={tournaments.error} onRetry={tournaments.reload} title="Tournaments could not be loaded" />
      ) : tournaments.data.length === 0 ? (
        <EmptyState icon={ClipboardX} title="No tournaments yet" message="Create a tournament first, then teams can register for it." />
      ) : (
        <>
          <div className="toolbar">
            <label className="filter filter-grow">
              <span>Tournament</span>
              <select value={tournamentId} onChange={(e) => { setParams({ tournament: e.target.value }); setFilter('ALL'); }}>
                {tournaments.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <div className="tabs tabs-inline" role="tablist" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button key={f} type="button" role="tab" aria-selected={filter === f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                  {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()} <span className="tab-count">{counts[f] || 0}</span>
                </button>
              ))}
            </div>
          </div>

          {selected && (
            <p className="result-count">
              {counts.ALL} of {selected.maxTeams} team slots requested
            </p>
          )}

          {regs.loading && !regs.data ? (
            <PageLoader label="Loading registrations" />
          ) : regs.error ? (
            <ErrorState error={regs.error} onRetry={regs.reload} title="Registrations could not be loaded" />
          ) : visible.length === 0 ? (
            <EmptyState icon={ClipboardX} title="No registrations here" message={counts.ALL ? 'No registrations have this status.' : 'No team has registered for this tournament yet.'} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Team</th><th>Captain</th><th>Contact</th><th>Players</th><th>Registered</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.teamName}</strong></td>
                      <td>{r.captainName}</td>
                      <td>{r.contactNumber}</td>
                      <td>{r.teamSize}</td>
                      <td>{formatDateTime(r.registeredAt)}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>
                        <div className="row-actions">
                          {r.status !== 'APPROVED' && (
                            <button type="button" className="btn btn-primary btn-sm" disabled={Boolean(busy)} onClick={() => setStatus(r, 'APPROVED')}>
                              {busy === `${r.id}:APPROVED` ? <Spinner size={14} /> : <Check size={15} />} Approve
                            </button>
                          )}
                          {r.status !== 'REJECTED' && (
                            <button type="button" className="btn btn-ghost btn-sm" disabled={Boolean(busy)} onClick={() => setStatus(r, 'REJECTED')}>
                              {busy === `${r.id}:REJECTED` ? <Spinner size={14} /> : <X size={15} />} Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
