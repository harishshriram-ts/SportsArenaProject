import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Pencil, Plus, Search, Trash2, Trophy } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorState, { InlineError } from '../../components/ErrorState';
import Field from '../../components/Field';
import { PageLoader, Spinner } from '../../components/Loader';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { createTournament, deleteTournament, listTournaments, updateTournament } from '../../services/tournamentService';
import { getErrorMessage } from '../../utils/errors';
import { formatMoney, formatShortDate } from '../../utils/format';
import { SPORT_SUGGESTIONS } from '../../utils/constants';
import { validateTournament } from '../../utils/validators';

const EMPTY = {
  name: '', sportType: '', description: '', location: '',
  startDate: '', endDate: '', registrationDeadline: '',
  entryFee: '0', prizeDetails: '', maxTeams: '8',
};

function toForm(t) {
  return {
    name: t.name || '',
    sportType: t.sportType || '',
    description: t.description || '',
    location: t.location || '',
    startDate: t.startDate || '',
    endDate: t.endDate || '',
    registrationDeadline: t.registrationDeadline || '',
    entryFee: t.entryFee ?? '0',
    prizeDetails: t.prizeDetails || '',
    maxTeams: t.maxTeams ?? '',
  };
}

export default function AdminTournaments() {
  useDocumentTitle('Manage tournaments');
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => listTournaments(), []);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (data || []).filter((t) => !term || [t.name, t.sportType, t.location].some((v) => v && v.toLowerCase().includes(term)));
  }, [data, q]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function openForm(t) {
    setEditing(t || 'new');
    setForm(t ? toForm(t) : EMPTY);
    setErrors({});
    setSubmitError('');
  }

  async function save(e) {
    e.preventDefault();
    const found = validateTournament(form);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length) return;
    setSaving(true);
    // TournamentRequest DTO (status is not part of it; the backend sets UPCOMING on creation)
    const payload = {
      name: form.name.trim(),
      sportType: form.sportType.trim(),
      description: form.description.trim() || null,
      location: form.location.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      registrationDeadline: form.registrationDeadline || null,
      entryFee: Number(form.entryFee),
      prizeDetails: form.prizeDetails.trim() || null,
      maxTeams: Number(form.maxTeams),
    };
    try {
      if (editing === 'new') {
        await createTournament(payload);
        toast.success('Tournament created.');
      } else {
        await updateTournament(editing.id, payload);
        toast.success('Tournament updated.');
      }
      setEditing(null);
      await reload();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not save this tournament. Check the dates and try again.'));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await deleteTournament(toDelete.id);
      toast.success(`${toDelete.name} was deleted.`);
      setToDelete(null);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'This tournament could not be deleted. It may still have team registrations.'));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Tournaments"
        subtitle="Create competitions and keep their details up to date."
        actions={<button type="button" className="btn btn-primary" onClick={() => openForm(null)}><Plus size={17} /> Add tournament</button>}
      />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input type="search" placeholder="Search by name, sport or location" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tournaments" />
        </div>
      </div>

      {loading && !data ? (
        <PageLoader label="Loading tournaments" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Tournaments could not be loaded" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={q ? 'No tournaments match your search' : 'No tournaments yet'}
          message={q ? 'Try a different search term.' : 'Create a tournament so teams can start registering.'}
          action={!q && <button type="button" className="btn btn-primary" onClick={() => openForm(null)}>Add tournament</button>}
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Tournament</th><th>Dates</th><th>Register by</th><th>Fee</th><th>Teams</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.name}</strong><div className="muted small">{t.sportType}, {t.location}</div></td>
                  <td>{formatShortDate(t.startDate)} to {formatShortDate(t.endDate)}</td>
                  <td>{t.registrationDeadline ? formatShortDate(t.registrationDeadline) : <span className="muted">None</span>}</td>
                  <td>{Number(t.entryFee) === 0 ? 'Free' : formatMoney(t.entryFee)}</td>
                  <td>{t.maxTeams}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/admin/registrations?tournament=${t.id}`} className="icon-btn" aria-label={`Registrations for ${t.name}`} title="Registrations"><ClipboardList size={17} /></Link>
                      <button type="button" className="icon-btn" onClick={() => openForm(t)} aria-label={`Edit ${t.name}`}><Pencil size={17} /></button>
                      <button type="button" className="icon-btn icon-danger" onClick={() => setToDelete(t)} aria-label={`Delete ${t.name}`}><Trash2 size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing === 'new' ? 'Add tournament' : 'Edit tournament'}
        onClose={() => setEditing(null)}
        closeDisabled={saving}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" form="tournament-form" className="btn btn-primary" disabled={saving}>
              {saving && <Spinner size={16} />} {editing === 'new' ? 'Create tournament' : 'Save changes'}
            </button>
          </>
        }
      >
        <form id="tournament-form" className="form-stack" onSubmit={save} noValidate>
          <Field label="Tournament name" value={form.name} onChange={set('name')} error={errors.name} />
          <div className="form-row">
            <Field label="Sport type" list="tournament-sport-options" value={form.sportType} onChange={set('sportType')} error={errors.sportType} />
            <datalist id="tournament-sport-options">{SPORT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
            <Field label="Location" value={form.location} onChange={set('location')} error={errors.location} />
          </div>
          <Field as="textarea" rows={3} maxLength={1000} label="Description" value={form.description} onChange={set('description')} />
          <div className="form-row form-row-3">
            <Field label="Starts" type="date" value={form.startDate} onChange={set('startDate')} error={errors.startDate} />
            <Field label="Ends" type="date" value={form.endDate} onChange={set('endDate')} error={errors.endDate} />
            <Field label="Register by (optional)" type="date" value={form.registrationDeadline} onChange={set('registrationDeadline')} error={errors.registrationDeadline} />
          </div>
          <div className="form-row form-row-3">
            <Field label="Entry fee (INR)" type="number" min="0" step="0.01" value={form.entryFee} onChange={set('entryFee')} error={errors.entryFee} />
            <Field label="Maximum teams" type="number" min="2" value={form.maxTeams} onChange={set('maxTeams')} error={errors.maxTeams} />
            <Field label="Prize details" value={form.prizeDetails} onChange={set('prizeDetails')} />
          </div>
          <InlineError>{submitError}</InlineError>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this tournament?"
        message={toDelete && (
          <>
            <p><strong>{toDelete.name}</strong> will be deleted permanently.</p>
            <p className="muted">If teams have already registered, the server may refuse the deletion.</p>
          </>
        )}
        confirmLabel="Delete tournament"
        cancelLabel="Keep tournament"
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
