import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (res.user?.role === 'admin' && redirectTo === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      if (err.data?.requiresVerification) {
        navigate('/register', {
          state: { pendingEmail: err.data.email || email },
        });
        return;
      }
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@kova.store');
      setPassword('Admin@123');
    } else {
      setEmail('customer@kova.store');
      setPassword('Customer@123');
    }
    setError('');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#E7E5E4] bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
          Welcome Back
        </p>
        <h1 className="font-editorial mt-1 text-3xl text-[#18181B]">
          Sign in to KOVA
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Access your orders, saved bag, or studio inventory.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-3 text-xs font-medium text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#18181B]">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#18181B]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#C2410C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Quick Demo Credential Fillers */}
        <div className="mt-6 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Quick Demo Fill
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => fillDemo('customer')}
              className="flex-1 rounded-lg border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#D6D3D1]"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="flex-1 rounded-lg border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#D6D3D1]"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#57534E]">
          New to KOVA?{' '}
          <Link to="/register" className="font-semibold text-[#C2410C] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}