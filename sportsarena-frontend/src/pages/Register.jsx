import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { InlineError } from '../components/ErrorState';
import { Spinner } from '../components/Loader';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { register } from '../services/authService';
import { getErrorMessage } from '../utils/errors';
import { validateRegister } from '../utils/validators';
import { destinationFor } from './Login';

export default function Register() {
  useDocumentTitle('Create account');
  const { user, signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={destinationFor(user.role, from)} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const found = validateRegister(form);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      // RegisterRequest DTO: { name, email, password, phone } - the response is an AuthResponse, so the user is signed in immediately.
      const payload = { name: form.name.trim(), email: form.email.trim(), password: form.password };
      if (form.phone.trim()) payload.phone = form.phone.trim();
      const response = await register(payload);
      const next = signIn(response);
      toast.success(`Account created. Welcome, ${next.name}.`);
      navigate(destinationFor(next.role, from), { replace: true });
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not create your account.'));
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>Create your account</h1>
      <p className="auth-sub">Book arenas and register teams with one login.</p>

      <form onSubmit={onSubmit} noValidate className="form-stack">
        <Field label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
        <Field label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} error={errors.phone} />
        <div className="form-row">
          <Field label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} hint="At least 6 characters." />
          <Field label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        </div>
        <InlineError>{submitError}</InlineError>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting && <Spinner size={16} />} Create account
        </button>
      </form>

      <p className="auth-switch">
        Already registered? <Link to="/login" state={{ from }}>Sign in</Link>
      </p>
    </>
  );
}
