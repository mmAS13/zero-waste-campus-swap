import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const u = await login(email.trim(), password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
    } catch (err) {
      setError(errMsg(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="text-center mb-4">
          <span className="brand-mark lg mx-auto">
            <i className="bi bi-recycle" />
          </span>
          <h1 className="h3 fw-bold mt-3 mb-1">Welcome back</h1>
          <p className="text-muted mb-0">Log in to swap, donate and track your impact.</p>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={submit} noValidate>
          <div className="mb-3">
            <label className="form-label fw-semibold">University email</label>
            <input
              type="email"
              className="form-control form-control-lg"
              autoComplete="email"
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              className="form-control form-control-lg"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-lg w-100" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Logging in...
              </>
            ) : (
              'Log in'
            )}
          </button>
        </form>

        <p className="text-center text-muted mt-4 mb-0">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
