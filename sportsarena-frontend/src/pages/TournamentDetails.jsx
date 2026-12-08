import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Hourglass, IndianRupee, MapPin, Medal, Users } from 'lucide-react';
import ErrorState, { InlineError } from '../components/ErrorState';
import Field from '../components/Field';
import { PageLoader, Spinner } from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import useAsync from '../hooks/useAsync';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMyRegistrations, getTournament, registerTeam } from '../services/tournamentService';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatMoney, todayISO } from '../utils/format';
import { validateTeamRegistration } from '../utils/validators';

const STATUS_COPY = {
  PENDING: 'Your registration is waiting for an admin to review it.',
  APPROVED: 'You are in. Your team has been approved for this tournament.',
  REJECTED: 'This registration was not approved. Contact the organisers if you think this is a mistake.',
};

export default function TournamentDetails() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const { data: t, loading, error, reload } = useAsync(() => getTournament(id), [id]);
  useDocumentTitle(t?.name || 'Tournament');

  // Only customers have registrations of their own.
  const mine = useAsync(() => (isAdmin ? Promise.resolve([]) : getMyRegistrations()), [isAdmin]);
  const myRegistration = (mine.data || []).find((r) => String(r.tournamentId) === String(id));

  const [form, setForm] = useState({ teamName: '', teamSize: '', captainName: '', contactNumber: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const deadlinePassed = t?.registrationDeadline && t.registrationDeadline < todayISO();
  const open = t && String(t.status).toUpperCase() === 'UPCOMING' && !deadlinePassed;

  async function submit(e) {
    e.preventDefault();
    const found = validateTeamRegistration(form);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      // TournamentRegistrationRequest DTO: { teamName, teamSize, captainName, contactNumber }
      await registerTeam(t.id, {
        teamName: form.teamName.trim(),
        teamSize: Number(form.teamSize),
        captainName: form.captainName.trim(),
        contactNumber: form.contactNumber.trim(),
      });
      toast.success('Team registered. Your registration is pending approval.');
      setForm({ teamName: '', teamSize: '', captainName: '', contactNumber: '' });
      await mine.reload();
    } catch (err) {
      const status = err.response?.status;
      const fallback =
        status === 409
          ? 'You have already registered for this tournament, or that team name is taken.'
          : status === 400
            ? 'Registration is closed, full, or one of the details is invalid.'
            : 'We could not register your team.';
      setSubmitError(getErrorMessage(err, fallback));
      if (status === 409) mine.reload();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page">
      <Link to="/tournaments" className="back-link"><ArrowLeft size={16} /> All tournaments</Link>

      {loading && !t ? (
        <PageLoader label="Loading tournament" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} title="This tournament could not be loaded" />
      ) : (
        <div className="detail-layout">
          <div className="detail-main">
            <div className="tournament-hero">
              <div className="tournament-hero-top">
                <span className="chip chip-solid">{t.sportType}</span>
                <StatusBadge status={t.status} />
              </div>
              <h1>{t.name}</h1>
              <ul className="fact-row">
                <li><CalendarDays size={18} /><span>{formatDate(t.startDate)} to {formatDate(t.endDate)}</span></li>
                <li><MapPin size={18} /><span>{t.location}</span></li>
              </ul>
            </div>

            <section className="panel">
              <h2>About the tournament</h2>
              <p className="prose">{t.description || 'The organisers have not added a description yet.'}</p>
            </section>

            <section className="panel">
              <h2>Key details</h2>
              <dl className="detail-grid">
                <div><dt><IndianRupee size={16} /> Entry fee</dt><dd>{Number(t.entryFee) === 0 ? 'Free' : `${formatMoney(t.entryFee)} per team`}</dd></div>
                <div><dt><Users size={16} /> Teams</dt><dd>Up to {t.maxTeams}</dd></div>
                <div><dt><Hourglass size={16} /> Register by</dt><dd>{t.registrationDeadline ? formatDate(t.registrationDeadline) : 'No deadline set'}</dd></div>
                <div><dt><Medal size={16} /> Prizes</dt><dd>{t.prizeDetails || 'To be announced'}</dd></div>
              </dl>
            </section>
          </div>

          <aside className="detail-side">
            <section className="panel" aria-labelledby="register-title">
              <h2 id="register-title">{myRegistration ? 'Your registration' : 'Register your team'}</h2>

              {isAdmin ? (
                <>
                  <p className="muted">Admins review registrations instead of registering teams.</p>
                  <Link to={`/admin/registrations?tournament=${t.id}`} className="btn btn-primary btn-block">Review registrations</Link>
                </>
              ) : mine.loading && !mine.data ? (
                <PageLoader label="Checking your registration" />
              ) : myRegistration ? (
                <div className="registration-state">
                  <StatusBadge status={myRegistration.status} />
                  <p>{STATUS_COPY[myRegistration.status] || ''}</p>
                  <dl className="mini-grid">
                    <div><dt>Team</dt><dd>{myRegistration.teamName}</dd></div>
                    <div><dt>Players</dt><dd>{myRegistration.teamSize}</dd></div>
                    <div><dt>Captain</dt><dd>{myRegistration.captainName}</dd></div>
                    <div><dt>Contact</dt><dd>{myRegistration.contactNumber}</dd></div>
                  </dl>
                  <Link to="/my-registrations" className="card-link">All my registrations</Link>
                </div>
              ) : !open ? (
                <div className="notice notice-info">
                  <Hourglass size={18} />
                  <span>{deadlinePassed ? 'The registration deadline has passed.' : 'Registration is not open for this tournament.'}</span>
                </div>
              ) : (
                <form className="form-stack" onSubmit={submit} noValidate>
                  <Field label="Team name" maxLength={100} value={form.teamName} onChange={set('teamName')} error={errors.teamName} />
                  <div className="form-row">
                    <Field label="Team size" type="number" min="1" max="100" value={form.teamSize} onChange={set('teamSize')} error={errors.teamSize} />
                    <Field label="Captain name" maxLength={100} value={form.captainName} onChange={set('captainName')} error={errors.captainName} />
                  </div>
                  <Field label="Contact number" type="tel" inputMode="tel" value={form.contactNumber} onChange={set('contactNumber')} error={errors.contactNumber} hint="10-15 digits, optionally starting with +." />
                  <InlineError>{submitError}</InlineError>
                  <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                    {submitting && <Spinner size={16} />} Register team
                  </button>
                  <p className="field-hint">An admin reviews each registration. Entry fee: {Number(t.entryFee) === 0 ? 'free' : formatMoney(t.entryFee)}.</p>
                </form>
              )}
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
