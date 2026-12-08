import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import StarRating from './StarRating';
import EmptyState from './EmptyState';
import ErrorState, { InlineError } from './ErrorState';
import { PageLoader, Spinner } from './Loader';
import Field from './Field';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createReview, listReviews } from '../services/arenaService';
import { getErrorMessage } from '../utils/errors';
import { formatDate } from '../utils/format';
import { validateReview } from '../utils/validators';

export default function ReviewSection({ arenaId }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const { data: reviews, loading, error, reload } = useAsync(() => listReviews(arenaId), [arenaId]);
  const [form, setForm] = useState({ rating: 0, comment: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const average = reviews?.length ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length : 0;

  async function submit(e) {
    e.preventDefault();
    const found = validateReview(form);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      // ReviewRequest DTO: { rating, comment }
      await createReview(arenaId, { rating: form.rating, comment: form.comment.trim() || null });
      toast.success('Thanks, your review is live.');
      setForm({ rating: 0, comment: '' });
      await reload();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not post your review.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="reviews-title">
      <div className="panel-head">
        <h2 id="reviews-title">Player reviews</h2>
        {reviews?.length > 0 && (
          <span className="rating-summary">
            <StarRating value={average} /> <strong>{average.toFixed(1)}</strong>
            <span className="muted">({reviews.length})</span>
          </span>
        )}
      </div>

      {loading && !reviews ? (
        <PageLoader label="Loading reviews" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Reviews could not be loaded" />
      ) : reviews.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No reviews yet" message="Played here? Be the first to leave a rating." />
      ) : (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review">
              <div className="review-head">
                <strong>{r.userName}</strong>
                <StarRating value={r.rating} size={15} />
                <span className="muted">{formatDate(r.createdAt)}</span>
              </div>
              {r.comment && <p>{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}

      {user && !isAdmin ? (
        <form className="review-form" onSubmit={submit} noValidate>
          <h3>Write a review</h3>
          <StarRating value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} label="Your rating" />
          {errors.rating && <p className="field-error">{errors.rating}</p>}
          <Field
            as="textarea"
            label="Comment (optional)"
            rows={3}
            maxLength={1000}
            value={form.comment}
            error={errors.comment}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
          />
          <InlineError>{submitError}</InlineError>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting && <Spinner size={16} />} Post review
          </button>
        </form>
      ) : !user ? (
        <p className="muted review-cta">
          <Link to="/login">Sign in</Link> to leave a review.
        </p>
      ) : null}
    </section>
  );
}
