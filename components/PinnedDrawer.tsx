'use client';

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Pin, X } from 'lucide-react';
import { formatShortTime, type ChatMessage } from '@/lib/chat-logic';
import { FormattedText } from './FormattedText';

interface PinnedDrawerProps {
  channelName: string;
  pinnedMessages: ChatMessage[];
  onClose: () => void;
  onUnpin: (message: ChatMessage) => void;
  onOpenThread: (message: ChatMessage) => void;
}

export function PinnedDrawer({
  channelName,
  pinnedMessages,
  onClose,
  onUnpin,
  onOpenThread,
}: PinnedDrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <motion.aside
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Pinned messages"
      className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-[360px] shrink-0 border-l-2 border-neutral-950 bg-[#FFFDF7] flex flex-col h-full"
    >
      <div className="px-4 py-3 border-b-2 border-neutral-950 bg-[#F4EFE6] flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">Pinned Messages</h2>
          <p className="text-xs font-mono font-medium text-neutral-700">#{channelName}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pinned messages"
          className="p-1.5 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {pinnedMessages.length === 0 ? (
          <div className="border-2 border-neutral-950 bg-white p-5 shadow-[4px_4px_0px_0px_#0A0A0A] text-center space-y-1.5">
            <Pin className="w-4 h-4 text-neutral-950 mx-auto" />
            <p className="text-sm font-bold text-neutral-950">No pinned messages yet</p>
            <p className="text-xs font-medium text-neutral-700">
              Pin important decisions or announcements from the channel feed to keep them handy.
            </p>
          </div>
        ) : (
          pinnedMessages.map((msg) => (
            <div
              key={msg.id}
              className="border-2 border-neutral-950 p-3.5 space-y-2.5 bg-white shadow-[4px_4px_0px_0px_#0A0A0A]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-xs font-bold text-neutral-950 truncate">
                    {msg.authorName}
                  </span>
                  <span aria-hidden="true" className="text-neutral-400 text-xs">
                    ·
                  </span>
                  <time className="text-[11px] font-mono font-medium tabular-nums text-neutral-600">
                    {formatShortTime(msg.createdAtMs)}
                  </time>
                </div>

                <button
                  type="button"
                  onClick={() => onUnpin(msg)}
                  aria-label={`Unpin message from ${msg.authorName}`}
                  className="text-xs font-bold text-neutral-950 bg-[#F4EFE6] border border-neutral-950 px-2 py-0.5 hover:bg-[#FEE2E2] transition-colors whitespace-nowrap shrink-0"
                >
                  Unpin
                </button>
              </div>

              <FormattedText
                text={msg.text}
                className="text-sm font-medium text-neutral-800 leading-relaxed whitespace-pre-wrap break-words"
              />

              <button
                type="button"
                onClick={() => onOpenThread(msg)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-neutral-950 bg-[#BAE6FD] border-2 border-neutral-950 hover:bg-[#7DD3FC] transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Open thread ({msg.replyCount})</span>
              </button>
            </div>
          ))
        )}
      </div>
    </motion.aside>
  );
}
