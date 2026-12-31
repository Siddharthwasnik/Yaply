'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import {
  formatShortTime,
  type ChatMessage,
  type SummaryDigest,
  type ThreadReplyItem,
} from '@/lib/chat-logic';
import type { ChatContextMessage } from '@/lib/gemini';
import { Composer } from './Composer';
import { FormattedText } from './FormattedText';
import { SummaryCard } from './SummaryCard';
import { UserAvatar } from './UserAvatar';

interface ThreadDrawerProps {
  parentMessage: ChatMessage;
  channelName: string;
  replies: ThreadReplyItem[];
  loading: boolean;
  onClose: () => void;
  onSendReply: (text: string) => Promise<void>;
}

export function ThreadDrawer({
  parentMessage,
  channelName,
  replies,
  loading,
  onClose,
  onSendReply,
}: ThreadDrawerProps) {
  const [digest, setDigest] = useState<SummaryDigest | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const threadContext: ChatContextMessage[] = [
    {
      authorName: parentMessage.authorName,
      text: parentMessage.text,
      timestamp: formatShortTime(parentMessage.createdAtMs),
    },
    ...replies.map((r) => ({
      authorName: r.authorName,
      text: r.text,
      timestamp: formatShortTime(r.createdAtMs),
    })),
  ];

  const handleSummarizeThread = async () => {
    setSummaryError(null);
    setSummarizing(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'thread',
          channelName,
          messages: threadContext,
        }),
      });
      const data = (await res.json()) as { digest?: SummaryDigest; error?: string };
      if (!res.ok || !data.digest) {
        throw new Error(data.error || 'Failed to summarize thread.');
      }
      setDigest(data.digest);
    } catch (error) {
      setSummaryError(
        error instanceof Error ? error.message : 'Unable to summarize thread.',
      );
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Thread discussion"
      className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-[390px] xl:w-[420px] shrink-0 border-l border-slate-200 bg-white flex flex-col h-full"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 truncate">Thread</h2>
          <p className="text-xs text-slate-500 truncate">#{channelName}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleSummarizeThread()}
            disabled={summarizing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            <span>{summarizing ? 'Summarizing...' : 'Summarize Thread'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close thread drawer"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Parent message */}
        <div className="pb-4 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <UserAvatar
              name={parentMessage.authorName}
              photoUrl={parentMessage.authorPhoto}
              size={32}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm font-semibold text-slate-900">
                  {parentMessage.authorName}
                </span>
                <span aria-hidden="true" className="text-slate-300 text-xs">
                  ·
                </span>
                <time className="text-xs font-mono tabular-nums text-slate-500">
                  {formatShortTime(parentMessage.createdAtMs)}
                </time>
              </div>
              <FormattedText
                text={parentMessage.text}
                className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words"
              />
            </div>
          </div>
        </div>

        {/* AI Summary Card */}
        {summaryError && (
          <div
            role="alert"
            className="p-3 border border-red-200 bg-red-50 text-xs text-red-800 rounded-md"
          >
            {summaryError}
          </div>
        )}
        {digest && (
          <SummaryCard
            title="Thread Summary"
            digest={digest}
            onDismiss={() => setDigest(null)}
          />
        )}

        {/* Reply divider */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
            {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
          </span>
          <div className="h-px bg-slate-200 flex-1" />
        </div>

        {/* Replies list */}
        {loading ? (
          <div className="space-y-3">
            <div className="h-12 bg-slate-100 rounded animate-pulse" />
            <div className="h-12 bg-slate-100 rounded animate-pulse" />
          </div>
        ) : replies.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            No replies yet. Start the thread discussion below.
          </p>
        ) : (
          <div className="space-y-4">
            {replies.map((reply) => (
              <div key={reply.id} className="flex items-start gap-3">
                <UserAvatar
                  name={reply.authorName}
                  photoUrl={reply.authorPhoto}
                  size={28}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-slate-900">
                      {reply.authorName}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 text-xs">
                      ·
                    </span>
                    <time className="text-[11px] font-mono tabular-nums text-slate-500">
                      {formatShortTime(reply.createdAtMs)}
                    </time>
                  </div>
                  <FormattedText
                    text={reply.text}
                    className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Thread Composer */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <Composer
          placeholder="Reply in thread..."
          channelName={channelName}
          contextMessages={threadContext}
          isReply
          onSend={onSendReply}
        />
      </div>
    </motion.aside>
  );
}
