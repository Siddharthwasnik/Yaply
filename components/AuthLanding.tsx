'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ExternalLink, Hash, MessageSquare, Send, Sparkles } from 'lucide-react';
import type { FormattedAuthError } from '@/lib/firebase-auth-error';
import { UserAvatar } from './UserAvatar';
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
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b-2 border-neutral-950 bg-white sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a href="#overview" className="focus:outline-none">
            <YaplyLogo />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-neutral-700"
          >
            <a
              href="#overview"
              className="hover:text-neutral-950 hover:underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#channels"
              className="hover:text-neutral-950 hover:underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Channels
            </a>
            <a
              href="#threads"
              className="hover:text-neutral-950 hover:underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Threads
            </a>
            <a
              href="#summaries"
              className="hover:text-neutral-950 hover:underline decoration-2 underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Summaries
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
            >
              {signingIn ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section
          id="overview"
          className="max-w-6xl mx-auto px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch scroll-mt-16"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs font-mono font-bold text-neutral-700 mb-3">
              Team Workspace · Channels &amp; Threads
            </p>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-950 leading-[1.08] [text-wrap:balance] mb-5">
              Fast, structured team chat built for loud clarity.
            </h1>
            <p className="text-base font-medium text-neutral-700 leading-relaxed max-w-xl mb-8">
              Organize decisions across topic channels, move side discussions into dedicated
              slide-over threads, and catch up in seconds with crisp AI digests and reply
              suggestions.
            </p>

            {authError && (
              <div
                role="alert"
                className="mb-6 p-3.5 border-2 border-neutral-950 bg-[#FEE2E2] text-red-950 text-sm font-semibold shadow-[3px_3px_0px_0px_#0A0A0A] space-y-2.5"
              >
                <p>{authError}</p>
                {(authErrorInfo?.localLoopbackFixUrl || authErrorInfo?.firebaseSettingsUrl) && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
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

            <div className="flex flex-wrap items-center gap-3.5">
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
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[4px_4px_0px_0px_#0A0A0A] hover:bg-[#F4EFE6] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap shrink-0"
              >
                <span>Preview Demo Workspace</span>
              </button>
            </div>
          </motion.div>

          {/* Neubrutalist Interactive Workspace Preview Frame */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 border-2 border-neutral-950 bg-white shadow-[6px_6px_0px_0px_#0A0A0A] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b-2 border-neutral-950 bg-[#F4EFE6] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-bold text-neutral-950">
                <Hash className="w-4 h-4 text-neutral-950" />
                <span>product-launch</span>
              </div>
              <span className="text-xs font-mono font-semibold tabular-nums text-neutral-700">
                Studio Core · 3 channels
              </span>
            </div>

            <div className="p-5 space-y-5 flex-1 bg-white">
              <div className="flex items-start gap-3">
                <UserAvatar name="Maya Lin" size={32} />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline gap-2 text-xs text-neutral-600">
                    <span className="text-sm font-bold text-neutral-950">Maya Lin</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-medium tabular-nums">09:15</span>
                  </div>
                  <p className="text-sm font-medium text-neutral-800 leading-relaxed">
                    Finalized the Q1 launch checklist. Let us keep API latency benchmarks in a
                    thread so the main channel stays scannable.
                  </p>
                  <button
                    type="button"
                    onClick={onEnterPreview}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-950 bg-[#BAE6FD] border-2 border-neutral-950 px-2.5 py-1 mt-1 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#7DD3FC] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>2 replies in thread</span>
                  </button>
                </div>
              </div>

              <div className="border-2 border-neutral-950 bg-[#FEF9C3] p-4 space-y-2.5 shadow-[4px_4px_0px_0px_#0A0A0A]">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-950">
                  <Sparkles className="w-3.5 h-3.5 text-neutral-950" />
                  <span>Thread Digest</span>
                </div>
                <p className="text-xs font-medium text-neutral-900 leading-relaxed">
                  Team aligned on a 500-message export cap for v2.4 and scheduled mobile drawer QA
                  for Thursday morning.
                </p>
                <div className="text-xs font-mono font-semibold text-neutral-700">
                  Decision · Export limit locked at 500 messages
                </div>
              </div>
            </div>

            <div className="px-5 py-3 border-t-2 border-neutral-950 bg-[#F4EFE6] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-neutral-600 truncate">
                Message #product-launch...
              </span>
              <button
                type="button"
                onClick={onEnterPreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap shrink-0"
              >
                <span>Open Live Demo</span>
                <Send className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        </section>

        {/* Three Feature Pillars */}
        <section className="border-t-2 border-neutral-950 bg-[#F4EFE6]">
          <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              id="channels"
              className="bg-white border-2 border-neutral-950 p-5 shadow-[4px_4px_0px_0px_#0A0A0A] hover:-translate-y-0.5 transition-transform space-y-3 scroll-mt-16"
            >
              <div className="w-9 h-9 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] flex items-center justify-center">
                <Hash className="w-4 h-4 text-neutral-950" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-neutral-950">Shared Cloud Rooms</h2>
                <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                  Create dedicated workspaces, share invite codes with teammates, and sync messages
                  across channels in real time.
                </p>
              </div>
            </div>

            <div
              id="threads"
              className="bg-white border-2 border-neutral-950 p-5 shadow-[4px_4px_0px_0px_#0A0A0A] hover:-translate-y-0.5 transition-transform space-y-3 scroll-mt-16"
            >
              <div className="w-9 h-9 bg-[#BAE6FD] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-neutral-950" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-neutral-950">Focused Thread Drawers</h2>
                <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                  Keep main channels clean by spinning side topics into slide-over threads with live
                  reply counts and pinned notes.
                </p>
              </div>
            </div>

            <div
              id="summaries"
              className="bg-[#FEF9C3] border-2 border-neutral-950 p-5 shadow-[4px_4px_0px_0px_#0A0A0A] hover:-translate-y-0.5 transition-transform space-y-3 scroll-mt-16"
            >
              <div className="w-9 h-9 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-neutral-950" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-neutral-950">AI Summaries &amp; Drafts</h2>
                <p className="text-sm font-medium text-neutral-800 leading-relaxed">
                  Distill long discussions into decisions and action items, or generate tone-matched
                  reply drafts before sending.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-neutral-950 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-neutral-700">
          <span className="font-bold text-neutral-950">Yaply · Team Chat &amp; Threads</span>
          <span className="font-mono">Real-time channels · Slide-over threads · AI digests</span>
        </div>
      </footer>
    </div>
  );
}
