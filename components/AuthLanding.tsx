'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Hash, MessageSquare, Sparkles } from 'lucide-react';

interface AuthLandingProps {
  onSignIn: () => void;
  onEnterPreview: () => void;
  signingIn: boolean;
  authError: string | null;
}

export function AuthLanding({
  onSignIn,
  onEnterPreview,
  signingIn,
  authError,
}: AuthLandingProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            Dispatch
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#channels"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Channels
            </a>
            <a
              href="#threads"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Threads
            </a>
            <a
              href="#summaries"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Summaries
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {signingIn ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section
          id="overview"
          className="max-w-6xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs font-mono text-slate-500 mb-3">
              Team Workspace · Channels &amp; Threads
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance] mb-5">
              Calm, structured team chat built for deep focus.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
              Organize decisions across topic channels, move side discussions into dedicated
              slide-over threads, and catch up in seconds with structured AI digests and reply
              suggestions.
            </p>

            {authError && (
              <div
                role="alert"
                className="mb-6 p-3.5 border border-red-200 bg-red-50 text-red-800 text-sm rounded-md"
              >
                {authError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{signingIn ? 'Connecting...' : 'Continue with Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onEnterPreview}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Preview Demo Workspace</span>
              </button>
            </div>
          </motion.div>

          {/* Editorial Workspace Preview Frame */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 border border-slate-200 rounded-lg bg-slate-50 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-slate-200 bg-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Hash className="w-4 h-4 text-slate-400" />
                <span>product-launch</span>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                Studio Core · 3 channels
              </span>
            </div>

            <div className="p-5 space-y-5 flex-1 bg-white">
              <div className="space-y-1.5">
                <div className="flex items-baseline gap-2 text-xs text-slate-500">
                  <span className="text-sm font-semibold text-slate-900">Maya Lin</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">09:15</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Finalized the Q1 launch checklist. Let us keep API latency benchmarks in a thread
                  so the main channel stays scannable.
                </p>
                <div className="text-xs text-blue-700 font-medium pt-0.5">
                  2 replies in thread
                </div>
              </div>

              <div className="border border-slate-200 bg-slate-50 rounded-md p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <Sparkles className="w-3.5 h-3.5 text-blue-700" />
                  <span>Thread Digest</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Team aligned on a 500-message export cap for v2.4 and scheduled mobile drawer QA
                  for Thursday morning.
                </p>
                <div className="text-xs text-slate-500">
                  Decision · Export limit locked at 500 messages
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Three Editorial Feature Pillars */}
        <section className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div id="channels" className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Hash className="w-4 h-4 text-blue-700" />
                <h2>Shared Cloud Rooms</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Create dedicated workspaces, share invite codes with teammates, and sync messages
                across channels in real time.
              </p>
            </div>

            <div id="threads" className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <MessageSquare className="w-4 h-4 text-blue-700" />
                <h2>Focused Thread Drawers</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Keep main channels clean by spinning side topics into slide-over threads with live
                reply counts and pinned notes.
              </p>
            </div>

            <div id="summaries" className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Sparkles className="w-4 h-4 text-blue-700" />
                <h2>AI Summaries &amp; Drafts</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Distill long discussions into decisions and action items, or generate tone-matched
                reply drafts before sending.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
