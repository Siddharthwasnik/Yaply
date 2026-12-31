'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  normalizeChannelSlug,
  validateChannelInput,
  validateInviteCode,
  validateWorkspaceName,
} from '@/lib/validation';

interface BaseModalProps {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalShell({ title, subtitle, onClose, children }: BaseModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-heading" className="text-base font-semibold text-slate-900">
              {title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title} dialog`}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function CreateWorkspaceModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const check = validateWorkspaceName(name);
    if (!check.ok || !check.value) {
      setError(check.error || 'Invalid workspace name.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreate(check.value);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Create a Workspace"
      subtitle="A shared room for your team with a #general channel and invite code."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="workspace-name-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Workspace Name
          </label>
          <input
            id="workspace-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Editorial Ops"
            autoFocus
            className="w-full px-3 py-2 text-sm text-slate-900 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {submitting ? 'Creating...' : 'Create Workspace'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function JoinWorkspaceModal({
  onClose,
  onJoin,
}: {
  onClose: () => void;
  onJoin: (inviteCode: string) => Promise<void>;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const check = validateInviteCode(code);
    if (!check.ok || !check.value) {
      setError(check.error || 'Invalid invite code.');
      return;
    }
    setSubmitting(true);
    try {
      await onJoin(check.value);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join workspace.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Join Workspace"
      subtitle="Enter the invite code shared by a teammate (e.g. DSP-4829)."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="invite-code-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Invite Code
          </label>
          <input
            id="invite-code-input"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="DSP-XXXXXX"
            autoFocus
            className="w-full px-3 py-2 text-sm font-mono uppercase text-slate-900 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {submitting ? 'Joining...' : 'Join Workspace'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function CreateChannelModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (name: string, description: string) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const previewSlug = normalizeChannelSlug(name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const check = validateChannelInput(name, description);
    if (!check.ok || !check.value) {
      setError(check.error || 'Invalid channel details.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreate(check.value.name, check.value.description);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create channel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Create Channel"
      subtitle="Channels organize conversations around a project, team, or topic."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="channel-name-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Channel Name
          </label>
          <input
            id="channel-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. design-reviews"
            autoFocus
            className="w-full px-3 py-2 text-sm text-slate-900 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {previewSlug && (
            <p className="text-xs font-mono text-slate-500 mt-1">
              Channel URL slug: #{previewSlug}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="channel-desc-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Description (optional)
          </label>
          <input
            id="channel-desc-input"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this channel used for?"
            maxLength={200}
            className="w-full px-3 py-2 text-sm text-slate-900 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {submitting ? 'Creating...' : 'Create Channel'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
