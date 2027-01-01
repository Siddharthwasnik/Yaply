'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, firebaseProjectId, googleProvider, testConnection } from '@/lib/firebase';
import { formatFirebaseAuthError, type FormattedAuthError } from '@/lib/firebase-auth-error';
import { syncUserProfile } from '@/lib/firestore-chat';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  authErrorInfo: FormattedAuthError | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authErrorInfo, setAuthErrorInfo] = useState<FormattedAuthError | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAuthErrorInfo(null);
        try {
          await syncUserProfile(nextUser);
        } catch (error) {
          console.error('Failed to sync profile:', error);
        }
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthErrorInfo(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const formatted = formatFirebaseAuthError(
        error,
        firebaseProjectId,
        typeof window !== 'undefined'
          ? {
              hostname: window.location.hostname,
              port: window.location.port,
              protocol: window.location.protocol,
              pathname: window.location.pathname,
              search: window.location.search,
            }
          : undefined,
      );
      setAuthErrorInfo(formatted);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    setAuthErrorInfo(null);
    try {
      await signOut(auth);
    } catch (error) {
      setAuthErrorInfo({
        code: '',
        message: error instanceof Error ? error.message : 'Unable to sign out.',
      });
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthErrorInfo(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        authError: authErrorInfo?.message ?? null,
        authErrorInfo,
        signingIn,
        signInWithGoogle,
        logOut,
        clearAuthError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
