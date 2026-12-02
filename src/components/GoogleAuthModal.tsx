import React, { useState } from 'react';
import { X, ExternalLink, ShieldCheck, Check, Key, Copy } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface GoogleAuthModalProps {
  onClose: () => void;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({ onClose }) => {
  const { 
    loginWithGoogleRedirect,
    googleClientId,
    setGoogleClientId,
    callbackUrl,
    signInWithMockGoogle,
    isIframe
  } = useAuth();
  
  const [copiedUri, setCopiedUri] = useState(false);
  const [customClientIdInput, setCustomClientIdInput] = useState(googleClientId || '');

  const effectiveCallback = (callbackUrl && (callbackUrl.startsWith('http://') || callbackUrl.startsWith('https://')))
    ? callbackUrl
    : (callbackUrl && callbackUrl.startsWith('/'))
      ? `${window.location.origin}${callbackUrl}`
      : `${window.location.origin}/auth/google/callback`;

  const handleCopyCallback = () => {
    navigator.clipboard.writeText(effectiveCallback);
    setCopiedUri(true);
    setTimeout(() => setCopiedUri(false), 2000);
  };

  const handleSaveAndRedirect = () => {
    if (customClientIdInput.trim()) {
      setGoogleClientId(customClientIdInput.trim());
    }
    loginWithGoogleRedirect();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div 
        className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-neutral-200 animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#007FC7] to-[#005a8f] text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
              Google Cloud Console OAuth 2.0
            </span>
          </div>

          <h3 className="font-serif text-2xl font-bold text-white">
            Google Actual Redirect Login
          </h3>
          <p className="text-xs text-sky-100/90 mt-1">
            Authenticates directly through Google's official OAuth authorization endpoint (<code className="text-white bg-white/20 px-1 rounded">accounts.google.com</code>).
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* Main Action: Actual Redirect to Google */}
          <div>
            <button
              onClick={handleSaveAndRedirect}
              className="w-full py-4 rounded-2xl bg-[#007FC7] hover:bg-[#006eb0] text-white text-sm font-bold flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl transition-all active:scale-98 cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.14z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>Continue with Google Redirect</span>
              <ExternalLink className="w-4 h-4 text-white/80" />
            </button>
            <p className="text-[11px] text-neutral-500 text-center mt-2">
              Redirects to Google OAuth consent screen and returns to Bailord.
            </p>
          </div>

          {/* Configuration Card */}
          <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-800 uppercase tracking-wide">
              <Key className="w-3.5 h-3.5 text-amber-600" />
              <span>Google Cloud Console Credentials</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                Authorized Redirect URI (Add to Google Cloud Console)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={effectiveCallback}
                  className="w-full text-xs p-2.5 rounded-xl border border-neutral-300 bg-white font-mono text-neutral-700"
                />
                <button
                  onClick={handleCopyCallback}
                  className="p-2.5 rounded-xl border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-700 hover:text-black transition-colors shrink-0"
                  title="Copy Redirect URI"
                >
                  {copiedUri ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                Client ID (from Google Cloud Console)
              </label>
              <input
                type="text"
                placeholder="xxxxxx.apps.googleusercontent.com"
                value={customClientIdInput}
                onChange={e => setCustomClientIdInput(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-neutral-300 bg-white font-mono text-neutral-700 focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
          </div>

          {/* Quick Sandbox Sign-In Fallback */}
          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-xs text-neutral-500">Need instant test access?</span>
            <button
              onClick={async () => {
                await signInWithMockGoogle();
                onClose();
              }}
              className="text-xs font-semibold text-[#007FC7] hover:text-[#005a8f] underline cursor-pointer"
            >
              Sign In as Demo Shopper (Instant Neon Sync)
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-400 pt-2 border-t border-neutral-100">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
            <span>OAuth 2.0 Web Client &bull; Synchronized with Neon PostgreSQL</span>
          </div>

        </div>
      </div>
    </div>
  );
};
