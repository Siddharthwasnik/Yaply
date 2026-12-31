'use client';

import React from 'react';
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
  return (
    <motion.aside
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Pinned messages"
      className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-[360px] shrink-0 border-l border-slate-200 bg-white flex flex-col h-full"
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Pinned Messages</h2>
          <p className="text-xs text-slate-500">#{channelName}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pinned messages"
          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {pinnedMessages.length === 0 ? (
          <div className="border border-slate-200 bg-slate-50 rounded-md p-5 text-center space-y-1.5">
            <Pin className="w-4 h-4 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-900">No pinned messages yet</p>
            <p className="text-xs text-slate-500">
              Pin important decisions or announcements from the channel feed to keep them handy.
            </p>
          </div>
        ) : (
          pinnedMessages.map((msg) => (
            <div
              key={msg.id}
              className="border border-slate-200 rounded-md p-3.5 space-y-2 bg-white"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {msg.authorName}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 text-xs">
                    ·
                  </span>
                  <time className="text-[11px] font-mono tabular-nums text-slate-500">
                    {formatShortTime(msg.createdAtMs)}
                  </time>
                </div>

                <button
                  type="button"
                  onClick={() => onUnpin(msg)}
                  aria-label={`Unpin message from ${msg.authorName}`}
                  className="text-xs text-slate-500 hover:text-slate-900 px-2 py-0.5 rounded hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Unpin
                </button>
              </div>

              <FormattedText
                text={msg.text}
                className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words"
              />

              <button
                type="button"
                onClick={() => onOpenThread(msg)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 transition-colors"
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
