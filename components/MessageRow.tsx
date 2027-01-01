'use client';

import React, { useState } from 'react';
import {
  Check,
  Eye,
  Lightbulb,
  MessageSquare,
  Pencil,
  Pin,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  formatShortTime,
  type ChatMessage,
} from '@/lib/chat-logic';
import { REACTION_KEYS, type ReactionKey } from '@/lib/validation';
import { FormattedText } from './FormattedText';
import { UserAvatar } from './UserAvatar';

const REACTION_META: Record<ReactionKey, { label: string; Icon: React.ComponentType<{ className?: string }> }> = {
  thumbsUp: { label: 'Like', Icon: ThumbsUp },
  check: { label: 'Approve', Icon: Check },
  eyes: { label: 'Reviewing', Icon: Eye },
  idea: { label: 'Insightful', Icon: Lightbulb },
};

interface MessageRowProps {
  message: ChatMessage;
  currentUserId: string;
  isThreadActive?: boolean;
  onOpenThread: (message: ChatMessage) => void;
  onToggleReaction: (message: ChatMessage, key: ReactionKey) => void;
  onTogglePin: (message: ChatMessage) => void;
  onEditMessage: (message: ChatMessage, nextText: string) => Promise<void>;
  onDeleteMessage: (message: ChatMessage) => void;
}

export function MessageRow({
  message,
  currentUserId,
  isThreadActive = false,
  onOpenThread,
  onToggleReaction,
  onTogglePin,
  onEditMessage,
  onDeleteMessage,
}: MessageRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.text);
  const [saving, setSaving] = useState(false);

  const isAuthor = message.authorId === currentUserId;

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || trimmed === message.text) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onEditMessage(message, trimmed);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      data-testid={`message-row-${message.id}`}
      className={`group relative py-3.5 px-4 -mx-4 transition-colors ${
        isThreadActive
          ? 'bg-[#FEF9C3]/70 border-l-4 border-l-neutral-950 pl-3'
          : 'hover:bg-[#F4EFE6]/70'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 shrink-0">
          <UserAvatar name={message.authorName} photoUrl={message.authorPhoto} size={32} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Header line — clean unboxed metadata with typographic separator */}
          <div className="flex items-baseline flex-wrap gap-2 mb-1">
            <span className="text-sm font-bold text-neutral-950">
              {message.authorName}
            </span>
            <span aria-hidden="true" className="text-neutral-400 text-xs">
              ·
            </span>
            <time className="text-xs font-mono font-medium tabular-nums text-neutral-600">
              {formatShortTime(message.createdAtMs)}
            </time>
            {message.isPinned && (
              <>
                <span aria-hidden="true" className="text-neutral-400 text-xs">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-950">
                  <Pin className="w-3 h-3" />
                  <span>Pinned</span>
                </span>
              </>
            )}
          </div>

          {/* Body or inline editor */}
          {editing ? (
            <form onSubmit={handleSaveEdit} className="space-y-2 mt-1">
              <textarea
                aria-label={`Edit message from ${message.authorName}`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                className="w-full text-sm font-medium text-neutral-950 bg-white border-2 border-neutral-950 px-3 py-2 focus:outline-none focus:bg-[#FFFDF7]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(message.text);
                    setEditing(false);
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <FormattedText text={message.text} />
          )}

          {/* Reactions + Thread Reply Trigger */}
          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            {REACTION_KEYS.map((key) => {
              const users = message.reactions?.[key] ?? [];
              const active = users.includes(currentUserId);
              if (users.length === 0) return null;
              const { label, Icon } = REACTION_META[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onToggleReaction(message, key)}
                  aria-label={`${label} reaction (${users.length})`}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-mono font-bold tabular-nums border-2 border-neutral-950 transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#FFE500] text-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A]'
                      : 'bg-white text-neutral-800 hover:bg-[#F4EFE6]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{users.length}</span>
                </button>
              );
            })}

            {message.replyCount > 0 && (
              <button
                type="button"
                onClick={() => onOpenThread(message)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-neutral-950 bg-[#BAE6FD] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#7DD3FC] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {message.replyCount} {message.replyCount === 1 ? 'reply' : 'replies'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Hover / Focus Action Toolbar */}
        <div className="pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 transition-opacity absolute right-3 top-2 z-10 flex items-center gap-0.5 bg-white border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] p-0.5">
          {REACTION_KEYS.map((key) => {
            const { label, Icon } = REACTION_META[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleReaction(message, key)}
                aria-label={`React ${label} to ${message.authorName}`}
                title={label}
                className="p-1.5 text-neutral-700 hover:text-neutral-950 hover:bg-[#FFE500] transition-colors"
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onOpenThread(message)}
            aria-label={`Reply in thread to ${message.authorName}`}
            title="Reply in thread"
            className="p-1.5 text-neutral-700 hover:text-neutral-950 hover:bg-[#BAE6FD] transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onTogglePin(message)}
            aria-label={
              message.isPinned
                ? `Unpin message from ${message.authorName}`
                : `Pin message from ${message.authorName}`
            }
            title={message.isPinned ? 'Unpin message' : 'Pin message'}
            className={`p-1.5 transition-colors ${
              message.isPinned
                ? 'text-neutral-950 bg-[#FFE500]'
                : 'text-neutral-700 hover:text-neutral-950 hover:bg-[#F4EFE6]'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
          </button>
          {isAuthor && (
            <>
              <button
                type="button"
                onClick={() => {
                  setDraft(message.text);
                  setEditing(true);
                }}
                aria-label={`Edit message from ${message.authorName}`}
                title="Edit message"
                className="p-1.5 text-neutral-700 hover:text-neutral-950 hover:bg-[#F4EFE6] transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteMessage(message)}
                aria-label={`Delete message from ${message.authorName}`}
                title="Delete message"
                className="p-1.5 text-neutral-700 hover:text-red-950 hover:bg-[#FEE2E2] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
