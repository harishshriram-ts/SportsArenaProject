import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Warehouse } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorState, { InlineError } from '../../components/ErrorState';
import Field from '../../components/Field';
import { PageLoader, Spinner } from '../../components/Loader';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { ArenaImage } from '../../components/SportArt';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { createArena, deleteArena, listArenas, updateArena } from '../../services/arenaService';
import { getErrorMessage } from '../../utils/errors';
import { formatMoney, formatTime, withSeconds } from '../../utils/format';
import { SPORT_SUGGESTIONS } from '../../utils/constants';
import { validateArena } from '../../utils/validators';

const EMPTY = { name: '', sportType: '', location: '', description: '', pricePerHour: '', openTime: '06:00', closeTime: '22:00', imageUrl: '' };

function toForm(arena) {
  return {
    name: arena.name || '',
    sportType: arena.sportType || '',
    location: arena.location || '',
    description: arena.description || '',
    pricePerHour: arena.pricePerHour ?? '',
    openTime: String(arena.openTime || '').slice(0, 5),
    closeTime: String(arena.closeTime || '').slice(0, 5),
    imageUrl: arena.imageUrl || '',
  };
}

export default function AdminArenas() {
  useDocumentTitle('Manage arenas');
  const toast = useToast();
  const { data: arenas, loading, error, reload } = useAsync(() => listArenas(), []);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | arena
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (arenas || []).filter((a) => !term || [a.name, a.location, a.sportType].some((v) => v && v.toLowerCase().includes(term)));
  }, [arenas, q]);

  function openForm(arena) {
    setEditing(arena || 'new');
    setForm(arena ? toForm(arena) : EMPTY);
    setErrors({});
    setSubmitError('');
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    const found = validateArena(form);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length) return;
    setSaving(true);
    // ArenaRequest DTO
    const payload = {
      name: form.name.trim(),
      sportType: form.sportType.trim(),
      location: form.location.trim(),
      description: form.description.trim() || null,
      pricePerHour: Number(form.pricePerHour),
      openTime: withSeconds(form.openTime),
      closeTime: withSeconds(form.closeTime),
      imageUrl: form.imageUrl.trim() || null,
    };
    try {
      if (editing === 'new') {
        await createArena(payload);
        toast.success('Arena added.');
      } else {
        await updateArena(editing.id, payload);
        toast.success('Arena updated.');
      }
      setEditing(null);
      await reload();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not save this arena.'));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await deleteArena(toDelete.id);
      toast.success(`${toDelete.name} was removed from the public listing.`);
      setToDelete(null);
      await reload();
    } catch (err) {
      toast.error(getErrorMessage(err, 'We could not delete this arena.'));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Arenas"
        subtitle="Add, edit and remove the facilities customers can book."
        actions={<button type="button" className="btn btn-primary" onClick={() => openForm(null)}><Plus size={17} /> Add arena</button>}
      />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input type="search" placeholder="Search by name, sport or location" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search arenas" />
        </div>
      </div>

      {loading && !arenas ? (
        <PageLoader label="Loading arenas" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Arenas could not be loaded" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Warehouse}
          title={q ? 'No arenas match your search' : 'No arenas yet'}
          message={q ? 'Try a different search term.' : 'Add your first arena so customers can start booking.'}
          action={!q && <button type="button" className="btn btn-primary" onClick={() => openForm(null)}>Add arena</button>}
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Arena</th><th>Sport</th><th>Location</th><th>Hours</th><th>Price</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {visible.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div className="cell-media">
                      <ArenaImage src={a.imageUrl} sportType={a.sportType} alt="" className="thumb" />
                      <strong>{a.name}</strong>
                    </div>
                  </td>
                  <td><span className="chip">{a.sportType}</span></td>
                  <td>{a.location}</td>
                  <td>{formatTime(a.openTime)} to {formatTime(a.closeTime)}</td>
                  <td>{formatMoney(a.pricePerHour)}<span className="muted"> / hr</span></td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" onClick={() => openForm(a)} aria-label={`Edit ${a.name}`}><Pencil size={17} /></button>
                      <button type="button" className="icon-btn icon-danger" onClick={() => setToDelete(a)} aria-label={`Delete ${a.name}`}><Trash2 size={17} /></button>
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
        title={editing === 'new' ? 'Add arena' : 'Edit arena'}
        onClose={() => setEditing(null)}
        closeDisabled={saving}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" form="arena-form" className="btn btn-primary" disabled={saving}>
              {saving && <Spinner size={16} />} {editing === 'new' ? 'Add arena' : 'Save changes'}
            </button>
          </>
        }
      >
        <form id="arena-form" className="form-stack" onSubmit={save} noValidate>
          <div className="form-row">
            <Field label="Arena name" value={form.name} onChange={set('name')} error={errors.name} />
            <Field label="Sport type" list="sport-options" value={form.sportType} onChange={set('sportType')} error={errors.sportType} />
            <datalist id="sport-options">{SPORT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <Field label="Location" value={form.location} onChange={set('location')} error={errors.location} />
          <Field as="textarea" rows={3} maxLength={1000} label="Description" value={form.description} onChange={set('description')} />
          <div className="form-row form-row-3">
            <Field label="Price per hour (INR)" type="number" min="0" step="0.01" value={form.pricePerHour} onChange={set('pricePerHour')} error={errors.pricePerHour} />
            <Field label="Opens at" type="time" value={form.openTime} onChange={set('openTime')} error={errors.openTime} />
            <Field label="Closes at" type="time" value={form.closeTime} onChange={set('closeTime')} error={errors.closeTime} />
          </div>
          <Field label="Image URL (optional)" type="url" value={form.imageUrl} onChange={set('imageUrl')} hint="Link to a photo of the arena. A drawing of the court is shown if this is empty." />
          <InlineError>{submitError}</InlineError>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this arena?"
        message={toDelete && (
          <>
            <p><strong>{toDelete.name}</strong> will be removed from the public listing and can no longer be booked.</p>
            <p className="muted">Existing bookings keep their record. This cannot be undone from the admin panel.</p>
          </>
        )}
        confirmLabel="Delete arena"
        cancelLabel="Keep arena"
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
