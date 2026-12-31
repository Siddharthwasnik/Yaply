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
  onOpenThread: (message: ChatMessage) => void;
  onToggleReaction: (message: ChatMessage, key: ReactionKey) => void;
  onTogglePin: (message: ChatMessage) => void;
  onEditMessage: (message: ChatMessage, nextText: string) => Promise<void>;
  onDeleteMessage: (message: ChatMessage) => void;
}

export function MessageRow({
  message,
  currentUserId,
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
      className="group relative py-3.5 px-4 -mx-4 rounded-md hover:bg-slate-50/80 transition-colors"
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 shrink-0">
          <UserAvatar name={message.authorName} photoUrl={message.authorPhoto} size={32} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Header line — clean unboxed metadata with typographic separator */}
          <div className="flex items-baseline flex-wrap gap-2 mb-1">
            <span className="text-sm font-semibold text-slate-900">
              {message.authorName}
            </span>
            <span aria-hidden="true" className="text-slate-300 text-xs">
              ·
            </span>
            <time className="text-xs font-mono tabular-nums text-slate-500">
              {formatShortTime(message.createdAtMs)}
            </time>
            {message.isPinned && (
              <>
                <span aria-hidden="true" className="text-slate-300 text-xs">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700">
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
                className="w-full text-sm text-slate-900 bg-white border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(message.text);
                    setEditing(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded hover:bg-slate-200/60 transition-colors whitespace-nowrap shrink-0"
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
                  className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-mono tabular-nums rounded border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-50 border-blue-200 text-blue-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-700 hover:text-blue-900 hover:bg-blue-50 rounded transition-colors whitespace-nowrap shrink-0"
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
        <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-0.5 bg-white border border-slate-200 rounded-md p-0.5 shrink-0">
          {REACTION_KEYS.map((key) => {
            const { label, Icon } = REACTION_META[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleReaction(message, key)}
                aria-label={`React ${label} to ${message.authorName}`}
                title={label}
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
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
            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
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
            className={`p-1.5 rounded transition-colors ${
              message.isPinned
                ? 'text-blue-700 bg-blue-50'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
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
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteMessage(message)}
                aria-label={`Delete message from ${message.authorName}`}
                title="Delete message"
                className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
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
