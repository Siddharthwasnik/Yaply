'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthLanding } from '@/components/AuthLanding';
import { DispatchWorkspace } from '@/components/DispatchWorkspace';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FirebaseProvider, useFirebaseAuth } from '@/components/FirebaseProvider';

function DispatchAppContent() {
  const searchParams = useSearchParams();
  const { user, authReady, authError, authErrorInfo, signingIn, signInWithGoogle, logOut } =
    useFirebaseAuth();
  const [manualDemoMode, setManualDemoMode] = useState(false);
  const demoMode = manualDemoMode || searchParams.get('autostart') === '1';

  if (!authReady && !demoMode) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center p-6">
        <div className="border-2 border-neutral-950 bg-white px-7 py-5 shadow-[4px_4px_0px_0px_#0A0A0A] space-y-1.5 text-center">
          <p className="text-base font-bold tracking-tight text-neutral-950 font-display">Yaply</p>
          <p className="text-xs font-medium text-neutral-700">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <DispatchWorkspace
        mode="live"
        firebaseUser={user}
        onSignIn={() => void signInWithGoogle()}
        onSignOut={() => void logOut()}
      />
    );
  }

  if (demoMode) {
    return (
      <DispatchWorkspace
        mode="demo"
        firebaseUser={null}
        onSignIn={() => void signInWithGoogle()}
        onSignOut={() => void logOut()}
        onExitDemo={() => setManualDemoMode(false)}
        signingIn={signingIn}
        authError={authError}
        authErrorInfo={authErrorInfo}
      />
    );
  }

  return (
    <AuthLanding
      onSignIn={() => void signInWithGoogle()}
      onEnterPreview={() => setManualDemoMode(true)}
      signingIn={signingIn}
      authError={authError}
      authErrorInfo={authErrorInfo}
    />
  );
}

export default function HomePage() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center p-6">
              <div className="border-2 border-neutral-950 bg-[#FFE500] px-5 py-3 shadow-[4px_4px_0px_0px_#0A0A0A]">
                <p className="text-xs font-bold text-neutral-950">Loading Yaply...</p>
              </div>
            </div>
          }
        >
          <DispatchAppContent />
        </Suspense>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
