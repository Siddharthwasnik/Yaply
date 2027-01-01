'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import type { FormattedAuthError } from '@/lib/firebase-auth-error';
import { YaplyLogo } from './YaplyLogo';

interface AuthLandingProps {
  onSignIn: () => void;
  onEnterPreview: () => void;
  signingIn: boolean;
  authError: string | null;
  authErrorInfo?: FormattedAuthError | null;
}

export function AuthLanding({
  onSignIn,
  onEnterPreview,
  signingIn,
  authError,
  authErrorInfo,
}: AuthLandingProps) {
  return (
    <div className="min-h-screen bg-[#FFFDF7] text-neutral-950 flex flex-col">
      <header className="border-b-2 border-neutral-950 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <YaplyLogo />
          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="px-4 py-2 text-sm font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            {signingIn ? 'Signing in...' : 'Continue with Google'}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl w-full bg-white border-2 border-neutral-950 shadow-[6px_6px_0px_0px_#0A0A0A] p-8 sm:p-10 space-y-6"
        >
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-950 leading-[1.08] [text-wrap:balance]">
              Organized channels and threads for your team.
            </h1>
            <p className="text-base font-medium text-neutral-700 leading-relaxed">
              Keep group discussions structured in channels, move side conversations into threads,
              and summarize updates in one click.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3.5 border-2 border-neutral-950 bg-[#FEE2E2] text-red-950 text-sm font-semibold space-y-2.5"
            >
              <p>{authError}</p>
              {(authErrorInfo?.localLoopbackFixUrl || authErrorInfo?.firebaseSettingsUrl) && (
                <div className="flex flex-wrap items-center gap-2">
                  {authErrorInfo.localLoopbackFixUrl && (
                    <a
                      href={authErrorInfo.localLoopbackFixUrl}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 hover:bg-[#FFD600]"
                    >
                      Open on localhost
                    </a>
                  )}
                  {authErrorInfo.firebaseSettingsUrl && (
                    <a
                      href={authErrorInfo.firebaseSettingsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEF9C3]"
                    >
                      <span>Open Firebase Authorized Domains</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[4px_4px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
            >
              <span>{signingIn ? 'Connecting...' : 'Continue with Google'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onEnterPreview}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-neutral-950 bg-[#F4EFE6] border-2 border-neutral-950 shadow-[4px_4px_0px_0px_#0A0A0A] hover:bg-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap shrink-0"
            >
              <span>Preview Demo Workspace</span>
            </button>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
