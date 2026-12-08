import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Field from '../components/Field';
import { InlineError } from '../components/ErrorState';
import { Spinner } from '../components/Loader';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { login } from '../services/authService';
import { getErrorMessage } from '../utils/errors';
import { validateLogin } from '../utils/validators';
import { ROLES } from '../utils/constants';

export function destinationFor(role, from) {
  const path = from ? `${from.pathname}${from.search || ''}` : null;
  if (role === ROLES.ADMIN) return path && from.pathname.startsWith('/admin') ? path : '/admin';
  return path && !from.pathname.startsWith('/admin') && !['/login', '/register'].includes(from.pathname) ? path : '/';
}

export default function Login() {
  useDocumentTitle('Sign in');
  const { user, signIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const reason = location.state?.reason;

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to={destinationFor(user.role, from)} replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    setSubmitError('');
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      const response = await login({ email: form.email.trim(), password: form.password });
      const next = signIn(response);
      toast.success(`Welcome back, ${next.name}.`);
      navigate(destinationFor(next.role, from), { replace: true });
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'We could not sign you in.'));
      setSubmitting(false);
    }
  }

  return (
    <>
      <h1>Sign in</h1>
      <p className="auth-sub">
        {reason === 'book' ? 'Sign in to finish your booking.' : reason === 'protected' ? 'Sign in to continue to that page.' : 'Welcome back. Enter your details to continue.'}
      </p>

      <form onSubmit={onSubmit} noValidate className="form-stack">
        <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
        <div className="password-field">
          <Field
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
          />
          <button type="button" className="icon-btn password-toggle" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <InlineError>{submitError}</InlineError>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting && <Spinner size={16} />} Sign in
        </button>
      </form>

      <p className="auth-switch">
        New to SportsArena? <Link to="/register" state={{ from }}>Create an account</Link>
      </p>
    </>
  );
}
