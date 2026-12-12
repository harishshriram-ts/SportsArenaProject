
import { useMemo, useState } from 'react';
import { Ban, CalendarX2, Search } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import { PageLoader, Spinner } from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { cancelBooking, getAllBookings } from '../../services/bookingService';
import { getErrorMessage } from '../../utils/errors';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatTimeRange,
  pluralize
} from '../../utils/format';

const FILTERS = ['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED'];

export default function AdminBookings() {
  useDocumentTitle('Manage bookings');

  const toast = useToast();

  const {
    data: bookings,
    loading,
    error,
    reload,
    setData
  } = useAsync(() => getAllBookings(), []);

  const [filter, setFilter] = useState('ALL');
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toCancel, setToCancel] = useState(null);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();

    return (bookings || [])
      .filter((b) => filter === 'ALL' || b.status === filter)
      .filter(
        (b) =>
          !term ||
          [b.arenaName, b.userName, String(b.id)].some(
            (v) => v && v.toLowerCase().includes(term)
          )
      );
  }, [bookings, filter, q]);

  const replace = (updated) => {
    setData((list) =>
      (list || []).map((b) =>
        b.id === updated.id ? updated : b
      )
    );
  };

  async function cancel() {
    if (!toCancel) return;

    const b = toCancel;
    setBusyId(b.id);

    try {
      const updatedBooking = await cancelBooking(b.id);

      replace(updatedBooking);

      toast.success(`Booking #${b.id} cancelled.`);
    } catch (err) {
      toast.error(
        getErrorMessage(err, 'We could not cancel this booking.')
      );

      reload();
    } finally {
      setBusyId(null);
      setToCancel(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle="View customer reservations and cancel bookings when necessary."
      />

      <div className="toolbar">
        <div className="input-icon">
          <Search size={17} />

          <input
            type="search"
            placeholder="Search by arena, customer or booking number"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search bookings"
          />
        </div>

        <div
          className="tabs tabs-inline"
          role="tablist"
          aria-label="Filter by status"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={`tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'ALL'
                ? 'All'
                : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading && !bookings ? (
        <PageLoader label="Loading bookings" />
      ) : error ? (
        <ErrorState
          error={error}
          onRetry={reload}
          title="Bookings could not be loaded"
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No bookings found"
          message={
            (bookings || []).length
              ? 'No bookings match this filter or search.'
              : 'Bookings will appear here once customers start reserving slots.'
          }
        />
      ) : (
        <>
          <p className="result-count">
            {pluralize(visible.length, 'booking')}
          </p>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Arena</th>
                  <th>Date and time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {visible.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>

                    <td>
                      {b.userName}
                      <div className="muted small">
                        {formatDateTime(b.createdAt)}
                      </div>
                    </td>

                    <td>{b.arenaName}</td>

                    <td>
                      {formatDate(b.date)}
                      <div className="muted small">
                        {formatTimeRange(b.startTime, b.endTime)}
                      </div>
                    </td>

                    <td>{formatMoney(b.amount)}</td>

                    <td>
                      <StatusBadge status={b.status} />
                    </td>

                    <td>
                      <div className="row-actions">
                        {b.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={busyId === b.id}
                            onClick={() => setToCancel(b)}
                          >
                            {busyId === b.id ? (
                              <Spinner size={14} />
                            ) : (
                              <Ban size={15} />
                            )}
                            Cancel
                          </button>
                        )}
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
        open={Boolean(toCancel)}
        title="Cancel this booking?"
        message={
          toCancel && (
            <p>
              Booking #{toCancel.id} for {toCancel.userName} at{' '}
              {toCancel.arenaName} on {formatDate(toCancel.date)},{' '}
              {formatTimeRange(
                toCancel.startTime,
                toCancel.endTime
              )}{' '}
              will be cancelled.
            </p>
          )
        }
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        busy={Boolean(toCancel) && busyId === toCancel.id}
        onConfirm={cancel}
        onCancel={() => setToCancel(null)}
      />
    </>
  );
}
