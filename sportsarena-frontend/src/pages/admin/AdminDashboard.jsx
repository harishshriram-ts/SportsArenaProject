import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Check, IndianRupee, Users, Warehouse } from 'lucide-react';
import { BarList, ColumnChart, DonutChart } from '../../components/Charts';
import ErrorState from '../../components/ErrorState';
import { PageLoader, Spinner } from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useAsync from '../../hooks/useAsync';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { getDashboard, getStats } from '../../services/adminService';
import { confirmBooking, getAllBookings } from '../../services/bookingService';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, formatMoney, formatShortDate, formatTimeRange, toISODate } from '../../utils/format';

async function loadDashboard() {
  // The dashboard endpoint is the source of truth for the counters; the stats endpoint
  // counts only active arenas, so it is used for that one number. Bookings feed the charts.
  const [dashboard, stats, bookings] = await Promise.all([
    getDashboard(),
    getStats().catch(() => null),
    getAllBookings().catch(() => null),
  ]);
  return { dashboard, stats, bookings };
}

export default function AdminDashboard() {
  useDocumentTitle('Admin dashboard');
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(loadDashboard, []);
  const [confirmingId, setConfirmingId] = useState(null);

  const bookings = data?.bookings;

  const perDay = useMemo(() => {
    if (!bookings) return [];
    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const key = toISODate(d);
      days.push({
        label: formatShortDate(key),
        value: bookings.filter((b) => b.date === key && b.status !== 'CANCELLED').length,
      });
    }
    return days;
  }, [bookings]);

  const perArena = useMemo(() => {
    if (!bookings) return [];
    const counts = {};
    bookings.filter((b) => b.status !== 'CANCELLED').forEach((b) => {
      counts[b.arenaName] = (counts[b.arenaName] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [bookings]);

  const pending = (bookings || []).filter((b) => b.status === 'PENDING').slice(0, 5);

  async function confirm(b) {
    setConfirmingId(b.id);
    try {
      const updated = await confirmBooking(b.id);
      setData((d) => ({
        ...d,
        bookings: d.bookings.map((x) => (x.id === updated.id ? updated : x)),
        dashboard: {
          ...d.dashboard,
          pendingBookings: Math.max(0, d.dashboard.pendingBookings - 1),
          confirmedBookings: d.dashboard.confirmedBookings + 1,
        },
      }));
      toast.success(`Booking #${b.id} confirmed.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'We could not confirm this booking.'));
      reload();
    } finally {
      setConfirmingId(null);
    }
  }

  if (loading && !data) return <PageLoader label="Loading dashboard" />;
  if (error) return <ErrorState error={error} onRetry={reload} title="The dashboard could not be loaded" />;

  const { dashboard, stats } = data;
  const activeArenas = stats?.totalArenas ?? dashboard.totalArenas;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Bookings, revenue and what needs your attention today." />

      <div className="stat-grid">
        <div className="stat-card stat-primary">
          <IndianRupee size={20} />
          <span>Total revenue</span>
          <strong>{formatMoney(dashboard.totalRevenue ?? 0)}</strong>
        </div>
        <div className="stat-card">
          <CalendarCheck size={20} />
          <span>Total bookings</span>
          <strong>{dashboard.totalBookings}</strong>
        </div>
        <div className="stat-card">
          <Warehouse size={20} />
          <span>Active arenas</span>
          <strong>{activeArenas}</strong>
        </div>
        <div className="stat-card">
          <Users size={20} />
          <span>Registered users</span>
          <strong>{dashboard.totalUsers}</strong>
        </div>
      </div>

      <div className="dash-grid">
        <section className="panel">
          <h2>Booking status</h2>
          <DonutChart
            centerLabel="bookings"
            centerValue={dashboard.totalBookings}
            segments={[
              { label: 'Confirmed', value: dashboard.confirmedBookings, color: 'var(--em)' },
              { label: 'Pending', value: dashboard.pendingBookings, color: 'var(--amber)' },
              { label: 'Cancelled', value: dashboard.cancelledBookings, color: 'var(--red)' },
            ]}
          />
        </section>

        <section className="panel">
          <h2>Bookings in the next 7 days</h2>
          {bookings ? <ColumnChart items={perDay} emptyText="No upcoming bookings this week." /> : <p className="muted">Booking details could not be loaded.</p>}
        </section>

        <section className="panel">
          <h2>Most booked arenas</h2>
          {bookings ? <BarList items={perArena} emptyText="No bookings yet." /> : <p className="muted">Booking details could not be loaded.</p>}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Waiting for confirmation</h2>
            <Link to="/admin/bookings" className="card-link">All bookings</Link>
          </div>
          {pending.length === 0 ? (
            <p className="muted">Nothing is waiting. New pending bookings will appear here.</p>
          ) : (
            <ul className="queue">
              {pending.map((b) => (
                <li key={b.id}>
                  <div>
                    <strong>{b.arenaName}</strong>
                    <span className="muted">{b.userName}, {formatDate(b.date)}, {formatTimeRange(b.startTime, b.endTime)}</span>
                  </div>
                  <StatusBadge status={b.status} />
                  <button type="button" className="btn btn-primary btn-sm" disabled={confirmingId === b.id} onClick={() => confirm(b)}>
                    {confirmingId === b.id ? <Spinner size={14} /> : <Check size={15} />} Confirm
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
