import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleButton from '../components/GoogleButton';
import { Mail, LogIn, AlertCircle, Zap, ShieldCheck, Ticket } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { instantLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const fromState = location.state?.from;
  const fromPath = redirectParam || (typeof fromState === 'string' ? fromState : fromState?.pathname);
  const redirectMessage = location.state?.message || (redirectParam ? 'Please sign in to register for this event.' : null);

  // Instant Passwordless & Direct Login Function
  const handleInstantSignIn = async (userEmail) => {
    setError('');
    setIsSubmitting(true);

    const targetEmail = userEmail ? userEmail.trim().toLowerCase() : '';

    if (!targetEmail) {
      setError('Please enter an email address in the box.');
      setIsSubmitting(false);
      return;
    }

    try {
      const data = await instantLogin(targetEmail);
      const userRole = data.user?.role || 'attendee';

      // Redirect to original page if redirected from event detail, else home/admin
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else if (userRole === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('Instant Sign In Error:', err);
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleInstantSignIn(email);
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))]">
      {/* Ambient background blur circle */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-4">
        {/* Instant 1-Click Quick Logins Banner */}
        <div className="bg-indigo-950/60 border border-indigo-500/30 p-4 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Instant 1-Click Quick Logins</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleInstantSignIn('attendee.demo@eventsphere.com')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Ticket className="w-4 h-4 shrink-0" />
              <span>Demo Attendee</span>
            </button>
            <button
              type="button"
              onClick={() => handleInstantSignIn('admin.demo@eventsphere.com')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-300" />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>

        {/* Card */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6">
          {redirectMessage && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm font-medium animate-fadeIn">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-indigo-400" />
              <span>{redirectMessage}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Address Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gmailid@gmail.com"
                  className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
                />
              </div>
            </div>

            {/* Instant Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-indigo-500/35 active:scale-[0.99] cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing In Instantly...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-slate-800" />
            <span className="absolute px-3 bg-slate-900 text-xs text-slate-500 uppercase tracking-wider font-semibold">
              or
            </span>
          </div>

          {/* Google Sign-In Option */}
          <GoogleButton label="Continue with Google" />
        </div>
      </div>
    </div>
  );
}
