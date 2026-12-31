'use client';

import React, { useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import type { ReplySuggestion, ReplyTone } from '@/lib/chat-logic';
import type { ChatContextMessage } from '@/lib/gemini';
import { validateMessageText } from '@/lib/validation';

interface ComposerProps {
  placeholder: string;
  channelName: string;
  contextMessages: ChatContextMessage[];
  isReply?: boolean;
  onSend: (text: string) => Promise<void>;
}

const TONE_OPTIONS: { id: ReplyTone; label: string }[] = [
  { id: 'concise', label: 'Concise' },
  { id: 'clarifying', label: 'Clarifying' },
  { id: 'action', label: 'Action' },
];

export function Composer({
  placeholder,
  channelName,
  contextMessages,
  isReply = false,
  onSend,
}: ComposerProps) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const [tone, setTone] = useState<ReplyTone>('concise');
  const [suggesting, setSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<ReplySuggestion[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);

  const submitMessage = async () => {
    setSendError(null);
    const check = validateMessageText(text, isReply);
    if (!check.ok || !check.value) {
      setSendError(check.error || 'Please enter a valid message.');
      return;
    }

    setSending(true);
    try {
      await onSend(check.value);
      setText('');
      setSuggestions([]);
      setAiError(null);
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitMessage();
    }
  };

  const handleSuggestReplies = async (selectedTone = tone) => {
    if (contextMessages.length === 0) {
      setAiError('Post at least one message first so AI has conversation context.');
      return;
    }
    setAiError(null);
    setSuggesting(true);
    try {
      const res = await fetch('/api/ai/suggest-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelName,
          tone: selectedTone,
          draft: text,
          messages: contextMessages,
        }),
      });
      const data = (await res.json()) as {
        suggestions?: ReplySuggestion[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate suggestions.');
      }
      setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : 'Unable to load reply suggestions.',
      );
    } finally {
      setSuggesting(false);
    }
  };

  return (
    <div className="space-y-2.5">
      {/* AI Suggestions Strip */}
      {(suggesting || suggestions.length > 0 || aiError) && (
        <div className="border border-slate-200 bg-slate-50 rounded-md p-3 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span className="text-xs font-semibold text-slate-900">
                Suggested replies
              </span>
            </div>

            <div className="flex items-center gap-1">
              <div
                role="group"
                aria-label="Reply tone"
                className="flex items-center gap-0.5 p-0.5 bg-white border border-slate-200 rounded"
              >
                {TONE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTone(opt.id);
                      void handleSuggestReplies(opt.id);
                    }}
                    className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                      tone === opt.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label="Close reply suggestions"
                onClick={() => {
                  setSuggestions([]);
                  setAiError(null);
                }}
                className="p-1 text-slate-500 hover:text-slate-900 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {aiError && (
            <p role="alert" className="text-xs text-red-700">
              {aiError}
            </p>
          )}

          {suggesting && (
            <div className="grid grid-cols-1 gap-1.5">
              <div className="h-9 bg-slate-200/70 rounded animate-pulse" />
              <div className="h-9 bg-slate-200/70 rounded animate-pulse" />
            </div>
          )}

          {!suggesting && suggestions.length > 0 && (
            <div className="grid grid-cols-1 gap-1.5">
              {suggestions.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setText(item.text)}
                  className="text-left p-2.5 bg-white border border-slate-200 hover:border-blue-400 rounded transition-colors group"
                >
                  <span className="block text-[11px] font-semibold text-blue-700 mb-0.5">
                    {item.label}
                  </span>
                  <span className="block text-xs text-slate-700 group-hover:text-slate-900 leading-relaxed">
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Input Box */}
      <div className="border border-slate-200 bg-white rounded-md focus-within:border-slate-400 transition-colors">
        <label htmlFor={isReply ? 'thread-composer-input' : 'channel-composer-input'} className="sr-only">
          {placeholder}
        </label>
        <textarea
          id={isReply ? 'thread-composer-input' : 'channel-composer-input'}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (sendError) setSendError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={isReply ? 2 : 3}
          className="w-full px-3.5 pt-3 pb-2 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent resize-none focus:outline-none"
        />

        <div className="px-3 py-2 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSuggestReplies()}
              disabled={suggesting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-700" />
              <span>{suggesting ? 'Drafting...' : 'Suggest Reply'}</span>
            </button>
            {!isReply && (
              <span className="hidden sm:inline text-xs text-slate-400 whitespace-nowrap">
                Enter to send · Shift+Enter for newline
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => void submitMessage()}
            disabled={sending || text.trim().length === 0}
            aria-label={isReply ? 'Send thread reply' : 'Send message'}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{sending ? 'Sending...' : 'Send'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {sendError && (
        <p role="alert" className="text-xs text-red-700">
          {sendError}
        </p>
      )}
    </div>
  );
}
