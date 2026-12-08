
import { Link } from 'react-router-dom';
import { Clock, MapPin } from 'lucide-react';
import { formatMoney, formatTime } from '../utils/format';

export default function ArenaCard({ arena }) {
  return (
    <Link to={`/arenas/${arena.id}`} className="arena-card">

      <div className="arena-card-media">

        <img
          src={arena.imageUrl}
          alt={arena.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />

        <span className="chip chip-solid">
          {arena.sportType}
        </span>

      </div>

      <div className="arena-card-body">

        <h3>{arena.name}</h3>

        <p className="meta-line">
          <MapPin size={15} />
          {arena.location}
        </p>

        <p className="meta-line">
          <Clock size={15} />
          {formatTime(arena.openTime)} to {formatTime(arena.closeTime)}
        </p>

        <div className="arena-card-foot">

          <span className="price">
            {formatMoney(arena.pricePerHour)}
            <small> / hour</small>
          </span>

          <span className="card-link">
            View slots
          </span>

        </div>

      </div>

    </Link>
  );
}
