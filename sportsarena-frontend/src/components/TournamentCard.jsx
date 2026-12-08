import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Medal, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatMoney, formatShortDate } from '../utils/format';

export default function TournamentCard({ tournament: t }) {
  return (
    <Link to={`/tournaments/${t.id}`} className="tournament-card">
      <div className="tournament-card-top">
        <span className="chip">{t.sportType}</span>
        <StatusBadge status={t.status} />
      </div>
      <h3>{t.name}</h3>
      <ul className="tournament-facts">
        <li><CalendarDays size={15} /> {formatShortDate(t.startDate)} to {formatShortDate(t.endDate)}</li>
        <li><MapPin size={15} /> {t.location}</li>
        <li><Users size={15} /> Up to {t.maxTeams} teams</li>
        {t.prizeDetails && <li><Medal size={15} /> {t.prizeDetails}</li>}
      </ul>
      <div className="tournament-card-foot">
        <span className="price">
          {Number(t.entryFee) === 0 ? 'Free entry' : formatMoney(t.entryFee)}
          {Number(t.entryFee) !== 0 && <small> / team</small>}
        </span>
        <span className="card-link">View details</span>
      </div>
    </Link>
  );
}
