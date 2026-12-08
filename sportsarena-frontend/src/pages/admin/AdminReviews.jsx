import { useMemo, useState } from 'react';
import { MessageSquare, Search, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { PageLoader } from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StarRating from '../../components/StarRating';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { deleteReview, getReviews } from '../../services/adminService';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, pluralize } from '../../utils/format';

export default function AdminReviews() {
  useDocumentTitle('Manage reviews');
  const toast = useToast();
  const { data: reviews, loading, error, reload, setData } = useAsync(() => getReviews(), []);
  const [q, setQ] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (reviews || []).filter((r) => !term || [r.arenaName, r.userName, r.userEmail, r.comment].some((v) => v && v.toLowerCase().includes(term)));
  }, [reviews, q]);

  async function remove() {
    setDeleting(true);
    try {
      await deleteReview(toDelete.id);
      setData((list) => (list || []).filter((r) => r.id !== toDelete.id));
      toast.success('Review deleted.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'We could not delete this review.'));
      reload();
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <>
      <PageHeader title="Reviews" subtitle="Moderate what players say about your arenas." />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={17} />
          <input type="search" placeholder="Search by arena, reviewer or comment" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search reviews" />
        </div>
      </div>

      {loading && !reviews ? (
        <PageLoader label="Loading reviews" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Reviews could not be loaded" />
      ) : visible.length === 0 ? (
        <EmptyState icon={MessageSquare} title={q ? 'No reviews match your search' : 'No reviews yet'} message={q ? 'Try a different search term.' : 'Reviews from players will show up here.'} />
      ) : (
        <>
          <p className="result-count">{pluralize(visible.length, 'review')}</p>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Arena</th><th>Reviewer</th><th>Rating</th><th>Comment</th><th>Posted</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.arenaName}</strong></td>
                    <td>{r.userName}<div className="muted small">{r.userEmail}</div></td>
                    <td><StarRating value={r.rating} size={15} /></td>
                    <td className="cell-wrap">{r.comment || <span className="muted">No comment</span>}</td>
                    <td>{formatDate(r.createdAt)}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn icon-danger" onClick={() => setToDelete(r)} aria-label={`Delete review by ${r.userName}`}><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this review?"
        message={toDelete && <p>The {toDelete.rating}-star review by {toDelete.userName} for {toDelete.arenaName} will be removed permanently.</p>}
        confirmLabel="Delete review"
        cancelLabel="Keep review"
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
