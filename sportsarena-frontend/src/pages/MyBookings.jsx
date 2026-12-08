import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, CalendarX2, Clock, MapPin } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { PageLoader } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { cancelBooking, getMyBookings } from '../services/bookingService';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatDateTime, formatMoney, formatTimeRange } from '../utils/format';
import { BOOKING_HOLD_MINUTES } from '../utils/constants';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function MyBookings() {
  useDocumentTitle('My bookings');
  const toast = useToast();
  const { data: bookings, loading, error, reload, setData } = useAsync(() => getMyBookings(), []);
  const [filter, setFilter] = useState('ALL');
  const [target, setTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const visible = useMemo(() => (bookings || []).filter((b) => filter === 'ALL' || b.status === filter), [bookings, filter]);
  const counts = useMemo(() => {
    const c = { ALL: (bookings || []).length };
    (bookings || []).forEach((b) => {
      c[b.status] = (c[b.status] || 0) + 1;
    });
    return c;
  }, [bookings]);

  async function confirmCancel() {
    setCancelling(true);
    try {
      const updated = await cancelBooking(target.id);
      setData((list) => (list || []).map((b) => (b.id === updated.id ? updated : b)));
      toast.success('Booking cancelled. The slot is open again.');
      setTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'We could not cancel this booking.'));
      setTarget(null);
      reload();
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="container page">
      <PageHeader
        title="My bookings"
        subtitle="Track your reservations and cancel any you no longer need."
        actions={<Link to="/arenas" className="btn btn-primary">Book another arena</Link>}
      />

      {loading && !bookings ? (
        <PageLoader label="Loading your bookings" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="Your bookings could not be loaded" />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No bookings yet"
          message="Pick an arena and an open hour to make your first booking."
          action={<Link to="/arenas" className="btn btn-primary">Browse arenas</Link>}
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
            <EmptyState icon={CalendarX2} title="Nothing in this view" message="No bookings have this status." />
          ) : (
            <ul className="booking-list">
              {visible.map((b) => (
                <li key={b.id} className="booking-item">
                  <div className="booking-date">
                    <strong>{formatDate(b.date)}</strong>
                    <span><Clock size={14} /> {formatTimeRange(b.startTime, b.endTime)}</span>
                  </div>
                  <div className="booking-info">
                    <Link to={`/arenas/${b.arenaId}`} className="booking-arena">{b.arenaName}</Link>
                    <span className="muted"><MapPin size={14} /> Booking #{b.id}, made {formatDateTime(b.createdAt)}</span>
                    {b.status === 'PENDING' && (
                      <span className="muted small">Held for {BOOKING_HOLD_MINUTES} minutes from booking. It is released automatically if not confirmed.</span>
                    )}
                  </div>
                  <div className="booking-side">
                    <strong>{formatMoney(b.amount)}</strong>
                    <StatusBadge status={b.status} />
                  </div>
                  {b.status !== 'CANCELLED' && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTarget(b)}>
                      <Ban size={15} /> Cancel
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Cancel this booking?"
        message={target && <p>{target.arenaName} on {formatDate(target.date)}, {formatTimeRange(target.startTime, target.endTime)}. The slot will become available to other players.</p>}
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        busy={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
