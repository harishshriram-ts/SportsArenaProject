import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, IndianRupee, MapPin } from 'lucide-react';
import { ArenaImage } from '../components/SportArt';
import BookingPanel from '../components/BookingPanel';
import ReviewSection from '../components/ReviewSection';
import ErrorState from '../components/ErrorState';
import { PageLoader } from '../components/Loader';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getArena } from '../services/arenaService';
import { formatMoney, formatTime } from '../utils/format';

export default function ArenaDetails() {
  const { id } = useParams();
  const { data: arena, loading, error, reload } = useAsync(() => getArena(id), [id]);
  useDocumentTitle(arena?.name || 'Arena');

  return (
    <div className="container page">
      <Link to="/arenas" className="back-link">
        <ArrowLeft size={16} /> All arenas
      </Link>

      {loading && !arena ? (
        <PageLoader label="Loading arena" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="This arena could not be loaded" />
      ) : (
        <div className="detail-layout">
          <div className="detail-main">
            <ArenaImage src={arena.imageUrl} sportType={arena.sportType} alt={arena.name} className="detail-media" />
            <div className="detail-title">
              <span className="chip chip-solid">{arena.sportType}</span>
              <h1>{arena.name}</h1>
            </div>
            <ul className="fact-row">
              <li><MapPin size={18} /><span>{arena.location}</span></li>
              <li><Clock size={18} /><span>{formatTime(arena.openTime)} to {formatTime(arena.closeTime)}</span></li>
              <li><IndianRupee size={18} /><span>{formatMoney(arena.pricePerHour)} per hour</span></li>
            </ul>
            <section className="panel">
              <h2>About this arena</h2>
              <p className="prose">{arena.description || 'The arena team has not added a description yet.'}</p>
            </section>
            <ReviewSection arenaId={arena.id} />
          </div>
          <aside className="detail-side">
            <BookingPanel arena={arena} />
          </aside>
        </div>
      )}
    </div>
  );
}
