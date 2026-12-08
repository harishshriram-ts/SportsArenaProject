
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Warehouse, X } from 'lucide-react';
import ArenaCard from '../components/ArenaCard';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { SkeletonGrid } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { listArenas } from '../services/arenaService';
import { uniqueSports } from '../utils/sports';
import { formatMoney, pluralize } from '../utils/format';

// Different Unsplash images for each sport
const sportImages = {
  football: [
    'https://plus.unsplash.com/premium_photo-1684888759266-ce3768052c80?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=900&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1759210720456-c9814f721479?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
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

// Get a different image for each arena
function getArenaImage(arena) {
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

  const id = Number(arena.id) || 0;

  return images[id % images.length];
}

const SORTS = {
  recommended: { label: 'Default order', fn: () => 0 },
  priceAsc: {
    label: 'Price: low to high',
    fn: (a, b) => Number(a.pricePerHour) - Number(b.pricePerHour),
  },
  priceDesc: {
    label: 'Price: high to low',
    fn: (a, b) => Number(b.pricePerHour) - Number(a.pricePerHour),
  },
  name: {
    label: 'Name: A to Z',
    fn: (a, b) => a.name.localeCompare(b.name),
  },
};

export default function Arenas() {
  useDocumentTitle('Browse arenas');

  const [params, setParams] = useSearchParams();

  const sport = params.get('sport') || '';
  const q = params.get('q') || '';
  const maxPrice = params.get('max') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'recommended';

  const all = useAsync(() => listArenas(), []);

  const bySport = useAsync(
    () => (sport ? listArenas(sport) : Promise.resolve(null)),
    [sport]
  );

  const source = sport ? bySport : all;

  const sports = useMemo(
    () => uniqueSports(all.data || []),
    [all.data]
  );

  const priceCeiling = useMemo(() => {
    const prices = (all.data || []).map((a) =>
      Number(a.pricePerHour)
    );

    return prices.length ? Math.ceil(Math.max(...prices)) : 0;
  }, [all.data]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const limit = Number(maxPrice);

    return (source.data || [])
      .filter((a) =>
        !term ||
        [a.name, a.location, a.sportType, a.description].some(
          (v) => v && v.toLowerCase().includes(term)
        )
      )
      .filter(
        (a) => !limit || Number(a.pricePerHour) <= limit
      )
      .sort(SORTS[sort].fn);
  }, [source.data, q, maxPrice, sort]);

  function update(key, value) {
    const next = new URLSearchParams(params);

    if (value) next.set(key, value);
    else next.delete(key);

    setParams(next, { replace: true });
  }

  const hasFilters = Boolean(
    sport || q || maxPrice || sort !== 'recommended'
  );

  return (
    <div className="container page">

      <PageHeader
        title="Browse arenas"
        subtitle="Search by sport or location, then open an arena to see open hours."
      />

      <div className="filters" role="search">

        <label className="filter filter-grow">
          <span>Location or keyword</span>

          <div className="input-icon">
            <Search size={17} />

            <input
              type="search"
              placeholder="Try an area, arena name or sport"
              value={q}
              onChange={(e) => update('q', e.target.value)}
            />
          </div>
        </label>

        <label className="filter">
          <span>Sport</span>

          <select
            value={sport}
            onChange={(e) => update('sport', e.target.value)}
          >
            <option value="">All sports</option>

            {sports.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span>
            Max price / hour
            {maxPrice ? ` (${formatMoney(maxPrice)})` : ''}
          </span>

          <input
            type="range"
            min="0"
            max={priceCeiling || 0}
            step="50"
            disabled={!priceCeiling}
            value={maxPrice || priceCeiling || 0}
            onChange={(e) =>
              update(
                'max',
                Number(e.target.value) >= priceCeiling
                  ? ''
                  : e.target.value
              )
            }
          />
        </label>

        <label className="filter">
          <span>Sort by</span>

          <select
            value={sort}
            onChange={(e) =>
              update(
                'sort',
                e.target.value === 'recommended'
                  ? ''
                  : e.target.value
              )
            }
          >
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        {hasFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm filter-clear"
            onClick={() => setParams({}, { replace: true })}
          >
            <X size={15} /> Clear
          </button>
        )}

      </div>

      {source.loading && !source.data ? (
        <SkeletonGrid />

      ) : source.error ? (
        <ErrorState
          error={source.error}
          onRetry={() =>
            sport ? bySport.reload() : all.reload()
          }
          title="Arenas could not be loaded"
        />

      ) : results.length === 0 ? (
        <EmptyState
          icon={hasFilters ? SlidersHorizontal : Warehouse}
          title={
            hasFilters
              ? 'No arenas match these filters'
              : 'No arenas available yet'
          }
          message={
            hasFilters
              ? 'Try a different sport, a wider location search or a higher price limit.'
              : 'Check back soon, new arenas are added by the admin team.'
          }
          action={
            hasFilters && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setParams({}, { replace: true })}
              >
                Clear filters
              </button>
            )
          }
        />

      ) : (
        <>
          <p className="result-count">
            {pluralize(results.length, 'arena')} found
          </p>

          <div className="card-grid">
            {results.map((a) => (
              <ArenaCard
                key={a.id}
                arena={{
                  ...a,
                  imageUrl: getArenaImage(a),
                }}
              />
            ))}
          </div>
        </>
      )}

    </div>
  );
}
