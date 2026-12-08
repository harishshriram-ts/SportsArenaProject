
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Search, Trophy, Warehouse } from 'lucide-react';
import ArenaCard from '../components/ArenaCard';
import SportArt from '../components/SportArt';
import ErrorState from '../components/ErrorState';
import { SkeletonGrid } from '../components/Loader';
import EmptyState from '../components/EmptyState';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { getAvailability, listArenas } from '../services/arenaService';
import { formatMoney, formatTime, todayISO } from '../utils/format';
import { uniqueSports } from '../utils/sports';

// Unsplash images for each sport
const sportImages = {
  football: [
    'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=900&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=900&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=900&auto=format&fit=crop&q=80',
  ],

  cricket: [
    'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=900&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=900&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1593766827228-8737b2cd2e8f?w=900&auto=format&fit=crop&q=80',
  ],

  badminton: [
    'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=900&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1613918431703-aa50889e3be1?w=900&auto=format&fit=crop&q=80',
  ],
};

// Assign a separate image to each arena
function getArenaImage(arena) {
  // Use an image already saved for this arena, if available
  if (arena.imageUrl) {
    return arena.imageUrl;
  }

  const sport = (arena.sportType || '').toLowerCase();

  let images;

  if (sport.includes('football')) {
    images = sportImages.football;
  } else if (sport.includes('cricket')) {
    images = sportImages.cricket;
  } else if (sport.includes('badminton')) {
    images = sportImages.badminton;
  } else {
    images = sportImages.football;
  }

  const id = Math.abs(Number(arena.id) || 0);

  return images[id % images.length];
}

/** Live hour-by-hour board for the first arena */
function TodayBoard({ arena }) {
  const { data: slots, loading, error } = useAsync(
    () => getAvailability(arena.id, todayISO()),
    [arena.id]
  );

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="board">
      <SportArt sportType={arena.sportType} className="board-art" />

      <div className="board-panel">
        <div className="board-head">
          <div>
            <h2>{arena.name}</h2>
            <p>
              <MapPin size={14} /> {arena.location}
            </p>
          </div>

          <span className="price">
            {formatMoney(arena.pricePerHour)}
            <small> / hr</small>
          </span>
        </div>

        <p className="board-sub">Today's hours</p>

        {loading ? (
          <p className="muted">Checking slots...</p>
        ) : error ? (
          <p className="muted">
            Slots could not be loaded right now.
          </p>
        ) : slots.length === 0 ? (
          <p className="muted">No bookable hours today.</p>
        ) : (
          <ul className="board-slots">
            {slots.slice(0, 12).map((s, i) => {
              const [h, m] = String(s.startTime)
                .split(':')
                .map(Number);

              const passed = h * 60 + m < nowMinutes;
              const state = s.status
                ? 'taken'
                : passed
                  ? 'passed'
                  : 'open';

              return (
                <li
                  key={s.startTime}
                  className={`board-slot board-${state}`}
                  style={{ '--i': i }}
                >
                  {formatTime(s.startTime)}
                </li>
              );
            })}
          </ul>
        )}

        <Link
          to={`/arenas/${arena.id}`}
          className="btn btn-primary btn-block"
        >
          Book {arena.name}
        </Link>
      </div>
    </div>
  );
}

export default function Home() {
  useDocumentTitle('Book sports arenas online');

  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: arenas,
    loading,
    error,
    reload
  } = useAsync(() => listArenas(), []);

  const [sport, setSport] = useState('');
  const [location, setLocation] = useState('');

  const sports = useMemo(
    () => uniqueSports(arenas || []),
    [arenas]
  );

  const sportCounts = useMemo(() => {
    const counts = {};

    (arenas || []).forEach((a) => {
      counts[a.sportType] = (counts[a.sportType] || 0) + 1;
    });

    return counts;
  }, [arenas]);

  function search(e) {
    e.preventDefault();

    const params = new URLSearchParams();

    if (sport) params.set('sport', sport);
    if (location.trim()) params.set('q', location.trim());

    navigate(`/arenas${params.toString() ? `?${params}` : ''}`);
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">

          <div className="hero-copy">
            <h1>Find a pitch. Pick an hour. Play tonight.</h1>

            <p className="hero-lead">
              See which hours are open at every arena, book in a few taps,
              and enter tournaments with your team.
            </p>

            <form className="hero-search" onSubmit={search}>

              <label className="hero-field">
                <span>Sport</span>

                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                >
                  <option value="">Any sport</option>

                  {sports.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label className="hero-field">
                <span>Location</span>

                <input
                  type="text"
                  placeholder="Area or city"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </label>

              <button type="submit" className="btn btn-primary">
                <Search size={18} /> Search arenas
              </button>

            </form>
          </div>

          <div className="hero-visual">
            {arenas?.length > 0 ? (
              <TodayBoard arena={arenas[0]} />
            ) : (
              <div className="board board-empty">
                <SportArt
                  sportType="football"
                  className="board-art"
                />

                <div className="board-panel">
                  <h2>Live availability</h2>

                  <p className="muted">
                    {loading
                      ? 'Loading arenas...'
                      : error
                        ? 'Start the backend to see live hourly availability here.'
                        : 'Arenas will appear here once an admin adds them.'}
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {sports.length > 0 && (
        <section className="section container">

          <div className="section-head">
            <h2>Browse by sport</h2>
          </div>

          <ul className="sport-tiles">
            {sports.map((s) => (
              <li key={s}>
                <Link
                  to={`/arenas?sport=${encodeURIComponent(s)}`}
                  className="sport-tile"
                >
                  <div className="sport-tile-art">
                    <SportArt sportType={s} />
                  </div>

                  <strong>{s}</strong>

                  <span>
                    {sportCounts[s]}{' '}
                    {sportCounts[s] === 1 ? 'arena' : 'arenas'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

        </section>
      )}

      {/* Arenas with Unsplash images */}
      <section className="section container">

        <div className="section-head">
          <h2>Arenas you can book now</h2>

          <Link to="/arenas" className="card-link">
            See all arenas
          </Link>
        </div>

        {loading ? (
          <SkeletonGrid count={3} />

        ) : error ? (
          <ErrorState
            error={error}
            onRetry={reload}
            title="Arenas could not be loaded"
          />

        ) : arenas.length === 0 ? (
          <EmptyState
            icon={Warehouse}
            title="No arenas yet"
            message="Arenas added by the admin team will show up here."
          />

        ) : (
          <div className="card-grid">

            {arenas.slice(0, 3).map((a) => (
              <ArenaCard
                key={a.id}
                arena={{
                  ...a,
                  imageUrl: getArenaImage(a),
                }}
              />
            ))}

          </div>
        )}

      </section>

      <section className="section container">

        <div className="section-head">
          <h2>How booking works</h2>
        </div>

        <ol className="steps">

          <li>
            <h3>Choose an arena</h3>
            <p>
              Filter by sport, location and price, then open an arena
              to see its hours and reviews.
            </p>
          </li>

          <li>
            <h3>Pick your hours</h3>
            <p>
              Open hours are shown for any date. Select one hour or
              extend to a longer session.
            </p>
          </li>

          <li>
            <h3>Get it confirmed</h3>
            <p>
              Your booking is held while the arena confirms it.
              Track it, or cancel, from My bookings.
            </p>
          </li>

        </ol>
      </section>

      {!user && (
        <section className="container">

          <div className="cta-band">
            <div>
              <h2>Playing in a tournament?</h2>

              <p>
                Create an account to register your team and follow
                your approval status.
              </p>
            </div>

            <Link to="/register" className="btn btn-primary">
              <Trophy size={18} /> Create account
            </Link>
          </div>

        </section>
      )}
    </>
  );
}
