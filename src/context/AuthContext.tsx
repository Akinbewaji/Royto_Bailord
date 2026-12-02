import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types.ts';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loginWithGoogleRedirect: () => Promise<void>;
  loginWithGoogle: () => void;
  signInWithMockGoogle: (email?: string, name?: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  authView: 'login' | 'signup';
  setAuthView: (v: 'login' | 'signup') => void;
  googleClientId: string;
  setGoogleClientId: (id: string) => void;
  callbackUrl: string;
  isIframe: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

declare global {
  interface Window {
    google?: any;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('royto_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [googleClientId, setGoogleClientId] = useState<string>(
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );
  const [callbackUrl, setCallbackUrl] = useState<string>('');
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [isIframe, setIsIframe] = useState<boolean>(false);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('royto-auth-change', { detail: user }));
  }, [user]);

  useEffect(() => {
    setIsIframe(window.self !== window.top);
  }, []);

  // Ensure callback URL is strictly a full absolute URL with origin
  const ensureAbsoluteUrl = (url?: string): string => {
    if (!url) return `${window.location.origin}/auth/google/callback`;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/')) return `${window.location.origin}${url}`;
    return `${window.location.origin}/${url}`;
  };

  // Fetch backend config (Google client ID and callback URL from server env)
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(cfg => {
        if (cfg.googleClientId && !googleClientId) {
          setGoogleClientId(cfg.googleClientId);
        }
        if (cfg.callbackUrl) {
          setCallbackUrl(ensureAbsoluteUrl(cfg.callbackUrl));
        } else {
          setCallbackUrl(`${window.location.origin}/auth/google/callback`);
        }
      })
      .catch(err => {
        console.warn('Could not load /api/config', err);
        setCallbackUrl(`${window.location.origin}/auth/google/callback`);
      });
  }, []);

  // Listen for OAuth postMessage events from callback window
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'GOOGLE_AUTH_SUCCESS' && event.data?.user) {
        console.log('[Auth] Received Google OAuth user from callback:', event.data.user);
        setUser(event.data.user);
        localStorage.setItem('royto_user', JSON.stringify(event.data.user));
        setShowAuthModal(false);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Handle direct return if current page is opened with code/token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      // Direct redirect returned to frontend root
      fetch(`/api/auth/google/callback?code=${encodeURIComponent(code)}`)
        .then(() => {
          // Clean URL
          window.history.replaceState({}, document.title, window.location.pathname);
          const saved = localStorage.getItem('royto_user');
          if (saved) setUser(JSON.parse(saved));
        })
        .catch(err => console.error('Callback error:', err));
    }
  }, []);

  // Actual Google OAuth Redirect Login
  const loginWithGoogleRedirect = useCallback(async () => {
    const effectiveClientId = googleClientId || '679483021948-example.apps.googleusercontent.com';
    const redirect = ensureAbsoluteUrl(callbackUrl);

    // Construct the actual Google OAuth 2.0 Authorization URL
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + new URLSearchParams({
      client_id: effectiveClientId,
      redirect_uri: redirect,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'select_account',
      state: 'royto_redirect_auth'
    }).toString();

    console.log('[Google Auth] Initiating actual Google redirect login:', googleAuthUrl);

    // If running in top-level window, perform direct window.location.href redirect
    if (window.self === window.top) {
      window.location.href = googleAuthUrl;
      return;
    }

    // Inside iframe preview: Google blocks direct iframe navigation via X-Frame-Options.
    // Open provider's actual authorization URL directly in popup
    const popup = window.open(
      googleAuthUrl,
      'google_actual_oauth',
      'width=550,height=650,left=200,top=100,status=no,toolbar=no,menubar=no'
    );

    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      // If popup blocker intervened, show the modal with the direct link
      setShowAuthModal(true);
    }
  }, [googleClientId, callbackUrl]);

  const loginWithGoogle = () => {
    loginWithGoogleRedirect();
  };

  const signInWithMockGoogle = async (customEmail?: string, customName?: string) => {
    const email = customEmail || 'demo@bailord.com';
    const name = customName || 'Demo Shopper';
    const picture = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleId: `google_user_${Date.now()}`,
          email,
          name,
          picture,
        }),
      });
      const data = await res.json();
      const profile: UserProfile = data.user || {
        id: `usr_${Date.now()}`,
        googleId: `google_usr_${Date.now()}`,
        email,
        name,
        picture,
      };
      setUser(profile);
      localStorage.setItem('royto_user', JSON.stringify(profile));
      setShowAuthModal(false);
    } catch (err) {
      console.error('Sign-in error:', err);
    }
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed.');
    const profile: UserProfile = { ...data.user, createdAt: data.user.createdAt || new Date().toISOString() };
    setUser(profile);
    localStorage.setItem('royto_user', JSON.stringify(profile));
    setShowAuthModal(false);
  };

  const loginWithEmail = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed.');
    const profile: UserProfile = { ...data.user, createdAt: data.user.createdAt || new Date().toISOString() };
    setUser(profile);
    localStorage.setItem('royto_user', JSON.stringify(profile));
    setShowAuthModal(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('royto_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loginWithGoogleRedirect,
        loginWithGoogle,
        signInWithMockGoogle,
        registerWithEmail,
        loginWithEmail,
        logout,
        showAuthModal,
        setShowAuthModal,
        authView,
        setAuthView,
        googleClientId,
        setGoogleClientId,
        callbackUrl,
        isIframe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
