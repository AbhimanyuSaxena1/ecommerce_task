import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialPendingEmail = location.state?.pendingEmail || '';

  const [step, setStep] = useState(initialPendingEmail ? 'otp' : 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialPendingEmail);
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await register(name, email, password);
      if (res.devOtp) {
        setDevOtpHint(res.devOtp);
      }
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await verifyOtp(email, otp);
      navigate('/shop', { replace: true });
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-[#E7E5E4] bg-white p-8">
        {step === 'register' ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
              Customer Account
            </p>
            <h1 className="font-editorial mt-1 text-3xl text-[#18181B]">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-[#57534E]">
              Register with your email to verify via OTP and track orders.
            </p>

            {error && (
              <div className="mt-5 rounded-lg border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-3 text-xs font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#18181B]">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#18181B]">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-[#18181B]">
                  Password (min 6 characters)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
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
                {submitting ? 'Sending OTP...' : 'Continue & send OTP'}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              Step 2 of 2 — Verification
            </p>
            <h1 className="font-editorial mt-1 text-3xl text-[#18181B]">
              Verify your email
            </h1>
            <p className="mt-2 text-sm text-[#57534E]">
              Enter the 6-digit verification code sent to{' '}
              <span className="font-semibold text-[#18181B]">{email}</span>.
            </p>

            {devOtpHint && (
              <div className="mt-4 rounded-lg border border-[#15803D]/25 bg-[#15803D]/5 p-3 text-xs text-[#15803D]">
                Dev Mode OTP: <span className="tabular-nums font-bold">{devOtpHint}</span>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-lg border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-3 text-xs font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
              <div>
                <label htmlFor="otp-code" className="block text-xs font-semibold text-[#18181B]">
                  6-digit OTP code
                </label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="tabular-nums mt-1.5 w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-center text-lg font-semibold tracking-[0.35em] text-[#18181B] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otp.length !== 6}
                className="w-full rounded-lg bg-[#C2410C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9A3412] disabled:opacity-60"
              >
                {submitting ? 'Verifying...' : 'Verify & enter store'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('register');
                  setError('');
                }}
                className="w-full text-center text-xs font-medium text-[#57534E] hover:text-[#18181B]"
              >
                Edit email or resend code
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-xs text-[#57534E]">
          Already verified?{' '}
          <Link to="/login" className="font-semibold text-[#C2410C] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}