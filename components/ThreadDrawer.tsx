'use client';

import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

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
      className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-[390px] xl:w-[420px] shrink-0 border-l-2 border-neutral-950 bg-[#FFFDF7] flex flex-col h-full"
    >
      {/* Header */}
      <div className="px-4 py-2.5 border-b-2 border-neutral-950 bg-[#F4EFE6] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-bold text-neutral-950">Thread</h2>
          <span className="text-xs font-mono font-medium text-neutral-700 truncate">
            #{channelName}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleSummarizeThread()}
            disabled={summarizing}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-neutral-950" />
            <span>{summarizing ? 'Summarizing...' : 'Summarize'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close thread drawer"
            className="p-1 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Parent message */}
        <div className="pb-4 border-b-2 border-neutral-950">
          <div className="flex items-start gap-3">
            <UserAvatar
              name={parentMessage.authorName}
              photoUrl={parentMessage.authorPhoto}
              size={32}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm font-bold text-neutral-950">
                  {parentMessage.authorName}
                </span>
                <span aria-hidden="true" className="text-neutral-400 text-xs">
                  ·
                </span>
                <time className="text-xs font-mono font-medium tabular-nums text-neutral-600">
                  {formatShortTime(parentMessage.createdAtMs)}
                </time>
              </div>
              <FormattedText
                text={parentMessage.text}
                className="text-sm font-medium text-neutral-900 leading-relaxed whitespace-pre-wrap break-words"
              />
            </div>
          </div>
        </div>

        {/* AI Summary Card */}
        {summaryError && (
          <div
            role="alert"
            className="p-3 border-2 border-neutral-950 bg-[#FEE2E2] text-xs font-semibold text-red-950"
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
          <span className="text-xs font-mono font-bold tabular-nums text-neutral-700 whitespace-nowrap">
            {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
          </span>
          <div className="h-[2px] bg-neutral-950 flex-1" />
        </div>

        {/* Replies list */}
        {loading ? (
          <div className="space-y-3">
            <div className="h-12 bg-[#F4EFE6] border-2 border-neutral-950 animate-pulse" />
            <div className="h-12 bg-[#F4EFE6] border-2 border-neutral-950 animate-pulse" />
          </div>
        ) : replies.length === 0 ? (
          <p className="text-xs font-medium text-neutral-600 py-2">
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
                    <span className="text-xs font-bold text-neutral-950">
                      {reply.authorName}
                    </span>
                    <span aria-hidden="true" className="text-neutral-400 text-xs">
                      ·
                    </span>
                    <time className="text-[11px] font-mono font-medium tabular-nums text-neutral-600">
                      {formatShortTime(reply.createdAtMs)}
                    </time>
                  </div>
                  <FormattedText
                    text={reply.text}
                    className="text-sm font-medium text-neutral-900 leading-relaxed whitespace-pre-wrap break-words"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Thread Composer */}
      <div className="p-4 border-t-2 border-neutral-950 bg-white">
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
