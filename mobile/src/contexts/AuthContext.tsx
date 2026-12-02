import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { API, UserProfile } from '../api/client';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  isGoogleLoading: boolean;
  googleError: string | null;
  clearGoogleError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  // Load persisted user on startup
  useEffect(() => {
    AsyncStorage.getItem('royto_user')
      .then(saved => {
        if (saved) setUser(JSON.parse(saved));
      })
      .catch(error => console.warn('Could not restore saved account:', error))
      .finally(() => setIsLoading(false));
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const { user } = await API.login(email, password);
    const profile: UserProfile = { ...user, createdAt: user.createdAt || new Date().toISOString() };
    await AsyncStorage.setItem('royto_user', JSON.stringify(profile));
    setUser(profile);
  }, []);

  const registerWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const { user } = await API.register(name, email, password);
    const profile: UserProfile = { ...user, createdAt: user.createdAt || new Date().toISOString() };
    await AsyncStorage.setItem('royto_user', JSON.stringify(profile));
    setUser(profile);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setIsGoogleLoading(true);
    setGoogleError(null);
    try {
      const state = Math.random().toString(36).substring(2, 15);
      const redirectUri = makeRedirectUri({ scheme: 'royto', path: 'auth' });

      const { url: authUrl } = await API.getGoogleAuthUrl(state, redirectUri);

      // Open the auth session in the system browser via expo-web-browser
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

      if (result.type === 'cancel' || result.type === 'dismiss') {
        setGoogleError('Google sign-in was cancelled.');
        return;
      }

      if (result.type !== 'success' || !result.url) {
        setGoogleError('Google sign-in failed. Please try again.');
        return;
      }

      // Parse the redirect URL for the authorization code
      const { searchParams } = new URL(result.url);
      const code = searchParams.get('code');
      const returnedState = searchParams.get('state');

      if (returnedState !== state) {
        throw new Error('State mismatch. Possible CSRF attack.');
      }
      if (!code) {
        throw new Error('No authorization code returned from Google.');
      }

      // Exchange the code for a user profile via our server
      const { user } = await API.exchangeGoogleCode(code, redirectUri);
      const profile: UserProfile = { ...user, createdAt: user.createdAt || new Date().toISOString() };
      await AsyncStorage.setItem('royto_user', JSON.stringify(profile));
      setUser(profile);
    } catch (err: any) {
      setGoogleError(err.message || 'Google sign-in failed.');
    } finally {
      setIsGoogleLoading(false);
    }
  }, []);

  const clearGoogleError = useCallback(() => {
    setGoogleError(null);
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove(['royto_user', 'royto_cart']);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        isLoading,
        isGoogleLoading,
        googleError,
        clearGoogleError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
