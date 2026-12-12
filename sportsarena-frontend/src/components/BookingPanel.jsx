import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, CheckCircle2, ShieldAlert } from 'lucide-react';

import SlotGrid, { SlotLegend } from './SlotGrid';
import { Spinner } from './Loader';
import ErrorState, { InlineError } from './ErrorState';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

import { createBooking } from '../services/bookingService';
import {
  createPaymentOrder,
  verifyPayment,
} from '../services/paymentService';

import { getAvailability } from '../services/arenaService';
import { getErrorMessage } from '../utils/errors';

import {
  formatDate,
  formatMoney,
  formatTimeRange,
  timeToMinutes,
  todayISO,
  withSeconds,
} from '../utils/format';

import { BOOKING_HOLD_MINUTES } from '../utils/constants';

// Load Razorpay Checkout script.
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

// Calculate the maximum date: one calendar month from today.
function getMaxBookingDate() {
  const today = todayISO();
  const [year, month, day] = today.split('-').map(Number);

  const nextMonth = new Date(year, month, 1);

  const lastDayOfNextMonth = new Date(
    nextMonth.getFullYear(),
    nextMonth.getMonth() + 1,
    0
  ).getDate();

  nextMonth.setDate(Math.min(day, lastDayOfNextMonth));

  const yyyy = nextMonth.getFullYear();
  const mm = String(nextMonth.getMonth() + 1).padStart(2, '0');
  const dd = String(nextMonth.getDate()).padStart(2, '0');

  return `${yyyy}-${mm}-${dd}`;
}

export default function BookingPanel({ arena }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [date, setDate] = useState(todayISO());
  const [selection, setSelection] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [booked, setBooked] = useState(null);

  const minBookingDate = todayISO();
  const maxBookingDate = getMaxBookingDate();

  const { data: slots, loading, error, reload } = useAsync(
    () => getAvailability(arena.id, date),
    [arena.id, date]
  );

  useEffect(() => {
    setSelection(null);
    setSubmitError('');
    setBooked(null);
  }, [date, arena.id]);

  const states = useMemo(() => {
    if (!slots) return [];

    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const isToday = date === todayISO();

    return slots.map((slot) => {
      if (slot.status === 'CONFIRMED') return 'booked';
      if (slot.status === 'PENDING') return 'held';

      if (isToday && timeToMinutes(slot.startTime) < nowMinutes) {
        return 'past';
      }

      return 'free';
    });
  }, [slots, date]);

  function handleDateChange(value) {
    if (!value) return;

    if (value < minBookingDate || value > maxBookingDate) {
      toast.error('Bookings are allowed only within the next month.');
      return;
    }

    setDate(value);
  }

  function handleSelect(i) {
    setSubmitError('');

    setSelection((current) => {
      if (!current) return { from: i, to: i };

      if (i >= current.from && i <= current.to) {
        return current.from === current.to
          ? null
          : { from: current.from, to: current.to };
      }

      if (i === current.to + 1) {
        return { from: current.from, to: i };
      }

      if (i === current.from - 1) {
        return { from: i, to: current.to };
      }

      return { from: i, to: i };
    });
  }

  const summary = useMemo(() => {
    if (!selection || !slots?.[selection.from] || !slots?.[selection.to]) {
      return null;
    }

    const start = slots[selection.from].startTime;
    const end = slots[selection.to].endTime;
    const minutes = timeToMinutes(end) - timeToMinutes(start);

    return {
      start,
      end,
      minutes,
      estimate: (Number(arena.pricePerHour) * minutes) / 60,
    };
  }, [selection, slots, arena.pricePerHour]);

  async function startPayment(booking) {
    // Load Razorpay Checkout.
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error('Unable to load Razorpay Checkout. Check your internet connection.');
    }

    // Ask backend to create a Razorpay order.
    const order = await createPaymentOrder(booking.id);

    const options = {
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: 'SportsArena',
      description: `Arena booking #${booking.id}`,
      order_id: order.orderId,

      handler: async function (response) {
        try {
          // Verify payment on the backend.
          const verifiedBooking = await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          setBooked(verifiedBooking);
          toast.success('Payment successful! Your booking is confirmed.');
          await reload();
        } catch (err) {
          setSubmitError(
            getErrorMessage(
              err,
              'Payment verification failed. Please contact support before retrying.'
            )
          );

          toast.error('Payment verification could not be completed.');
          await reload();
        }
      },

      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },

      theme: {
        color: '#16a34a',
      },

      modal: {
        ondismiss: function () {
          setSubmitError(
            'Payment window closed. Your booking remains pending while its hold is active. You can retry from My Bookings.'
          );
        },
      },
    };

    const checkout = new window.Razorpay(options);

    checkout.on('payment.failed', function (response) {
      setSubmitError(
        response.error?.description || 'Payment failed. You can retry from My Bookings.'
      );

      toast.error('Payment failed.');
    });

    checkout.open();
  }

  async function handleBook() {
    if (!user) {
      navigate('/login', {
        state: { from: location, reason: 'book' },
      });
      return;
    }

    if (!summary) return;

    if (date < todayISO() || date > getMaxBookingDate()) {
      setSubmitError('You can only book within the next month.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      // First create a pending booking.
      const booking = await createBooking({
        arenaId: arena.id,
        date,
        startTime: withSeconds(summary.start),
        endTime: withSeconds(summary.end),
      });

      setBooked(booking);
      setSelection(null);

      await reload();

      // Then create the Razorpay order and open Checkout.
      await startPayment(booking);
    } catch (err) {
      setSubmitError(
        getErrorMessage(
          err,
          'We could not start the booking payment.'
        )
      );

      if (err.response?.status === 409) {
        await reload();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const hours = summary ? summary.minutes / 60 : 0;

  return (
    <section className="panel booking-panel" aria-labelledby="booking-title">
      <div className="panel-head">
        <h2 id="booking-title">Book a slot</h2>

        <span className="price price-lg">
          {formatMoney(arena.pricePerHour)}
          <small> / hour</small>
        </span>
      </div>

      {isAdmin && (
        <div className="notice notice-info">
          <ShieldAlert size={18} />
          <span>
            You are signed in as an admin. Manage bookings from the admin
            panel; booking is for customers.
          </span>
        </div>
      )}

      <label className="date-pick" htmlFor="booking-date">
        <CalendarDays size={18} />
        <span>Date</span>

        <input
          id="booking-date"
          type="date"
          min={minBookingDate}
          max={maxBookingDate}
          value={date}
          onChange={(e) => handleDateChange(e.target.value)}
        />
      </label>

      <p className="hint">
        Booking is available only for the next one month.
      </p>

      {loading && !slots ? (
        <div className="slot-loading">
          <Spinner /> Checking availability...
        </div>
      ) : error ? (
        <ErrorState
          error={error}
          onRetry={reload}
          title="Availability is unavailable right now"
        />
      ) : slots && slots.length === 0 ? (
        <p className="muted">
          No bookable hours for this arena. Its opening hours may be shorter
          than one hour.
        </p>
      ) : (
        <>
          <SlotGrid
            slots={slots || []}
            states={states}
            selection={selection}
            onSelect={handleSelect}
            busy={loading}
          />

          <SlotLegend />

          <p className="hint">
            Select one hour, then tap the next or previous hour to extend
            your booking.
          </p>
        </>
      )}

      {booked && (
        <div
          className={`notice ${
            booked.status === 'CONFIRMED'
              ? 'notice-success'
              : 'notice-info'
          }`}
          role="status"
        >
          <CheckCircle2 size={18} />

          <div>
            <strong>
              Booking #{booked.id} created for {formatDate(booked.date)},{' '}
              {formatTimeRange(booked.startTime, booked.endTime)}.
            </strong>

            <p>
              Amount {formatMoney(booked.amount)}.{' '}
              {booked.status === 'CONFIRMED'
                ? 'Payment verified. Your booking is confirmed.'
                : `Payment is pending. Your booking hold lasts ${BOOKING_HOLD_MINUTES} minutes.`}{' '}
              <Link to="/my-bookings">View my bookings</Link>
            </p>
          </div>
        </div>
      )}

      <div className="booking-summary">
        {summary ? (
          <>
            <div>
              <span className="muted">{formatDate(date)}</span>

              <strong>
                {formatTimeRange(summary.start, summary.end)}
              </strong>

              <span className="muted">
                {hours} {hours === 1 ? 'hour' : 'hours'} at {arena.name}
              </span>
            </div>

            <div className="summary-total">
              <span className="muted">Estimated total</span>
              <strong>{formatMoney(summary.estimate)}</strong>
            </div>
          </>
        ) : (
          <p className="muted">
            Choose an open slot to see your total.
          </p>
        )}
      </div>

      <InlineError>{submitError}</InlineError>

      <button
        type="button"
        className="btn btn-primary btn-block"
        disabled={!summary || submitting || isAdmin}
        onClick={handleBook}
      >
        {submitting && <Spinner size={16} />}

        {user
          ? submitting
            ? 'Starting payment...'
            : 'Book and Pay'
          : 'Sign in to book'}
      </button>
    </section>
  );
}
