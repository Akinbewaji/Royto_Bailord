import React, { useState } from 'react';
import { X, Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface AuthPageModalProps {
  onClose: () => void;
}

export const AuthPageModal: React.FC<AuthPageModalProps> = ({ onClose }) => {
  const {
    authView,
    setAuthView,
    loginWithGoogle,
    registerWithEmail,
    loginWithEmail,
  } = useAuth();

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const switchView = (v: 'login' | 'signup') => {
    setAuthView(v);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (authView === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      if (authView === 'signup') {
        await registerWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-neutral-100">

          {/* Header gradient banner */}
          <div className="relative bg-[#007FC7] px-8 pt-10 pb-8 overflow-hidden">
            <div className="absolute inset-0 opacity-15"
              style={{ background: 'radial-gradient(ellipse at top left, #ffffff 0%, transparent 60%), radial-gradient(ellipse at bottom right, #004e7b 0%, transparent 60%)' }}
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Logo */}
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-serif font-black text-[#007FC7] text-xl shadow-lg">
                B
              </div>
              <div>
                <span className="font-serif font-bold text-2xl text-white tracking-tight block leading-tight">BAILORD</span>
                <span className="text-[10px] tracking-[0.25em] text-sky-200 uppercase font-semibold block -mt-1">STORES</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-black/15 p-1 rounded-xl relative z-10">
              <button
                onClick={() => switchView('login')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  authView === 'login'
                    ? 'bg-white text-[#007FC7] shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => switchView('signup')}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  authView === 'signup'
                    ? 'bg-white text-[#007FC7] shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="px-8 py-7">

            {/* Headline */}
            <div className="mb-6">
              <h2 className="text-xl font-bold text-neutral-900">
                {authView === 'login' ? 'Welcome back' : 'Join Bailord'}
              </h2>
              <p className="text-sm text-neutral-500 mt-1">
                {authView === 'login'
                  ? 'Sign in to access your orders and saved preferences.'
                  : 'Create your account to shop, track orders, and write reviews.'}
              </p>
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 hover:border-neutral-300 transition-all text-sm font-medium text-neutral-800 shadow-sm mb-5 group"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-neutral-100" />
              <span className="text-xs text-neutral-400 font-medium">or continue with email</span>
              <div className="flex-1 h-px bg-neutral-100" />
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-700 font-medium">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">

              {authView === 'signup' && (
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-300 transition-all"
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-300 transition-all"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={authView === 'signup' ? 'new-password' : 'current-password'}
                  placeholder={authView === 'signup' ? 'Create password (min. 6 chars)' : 'Password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-300 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {authView === 'signup' && (
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-neutral-200 bg-neutral-50 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-300 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}

              {/* Submit */}
              <button
                id="auth-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-[#007FC7] hover:bg-[#006eb0] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2 cursor-pointer"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> {authView === 'signup' ? 'Creating Account...' : 'Signing In...'}</>
                ) : (
                  <>{authView === 'signup' ? 'Create Account' : 'Sign In'} <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>

            {/* Footer switch */}
            <p className="mt-5 text-center text-sm text-neutral-500">
              {authView === 'login' ? (
                <>New to Bailord?{' '}
                  <button onClick={() => switchView('signup')} className="font-semibold text-[#007FC7] hover:underline">
                    Create an account
                  </button>
                </>
              ) : (
                <>Already have an account?{' '}
                  <button onClick={() => switchView('login')} className="font-semibold text-[#007FC7] hover:underline">
                    Sign in
                  </button>
                </>
              )}
            </p>

            {/* Trust badge */}
            <div className="flex items-center justify-center gap-1.5 mt-5 text-xs text-neutral-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Your data is encrypted and never shared.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
