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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/50"
    >
      <div className="w-full max-w-md bg-white border-2 border-neutral-950 shadow-[6px_6px_0px_0px_#0A0A0A] overflow-hidden">
        <div className="px-5 py-4 border-b-2 border-neutral-950 bg-[#FFE500] flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-heading" className="text-base font-bold text-neutral-950">
              {title}
            </h2>
            <p className="text-xs font-medium text-neutral-800 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title} dialog`}
            className="p-1.5 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 bg-[#FFFDF7]">{children}</div>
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
            className="block text-xs font-bold text-neutral-950 mb-1.5"
          >
            Workspace Name
          </label>
          <input
            id="workspace-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Studio Ops"
            autoFocus
            className="w-full px-3 py-2 text-sm font-medium text-neutral-950 bg-white border-2 border-neutral-950 focus:outline-none focus:bg-[#FEF9C3]"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-red-950">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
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
      subtitle="Enter the invite code shared by a teammate (e.g. YPL-4829)."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="invite-code-input"
            className="block text-xs font-bold text-neutral-950 mb-1.5"
          >
            Invite Code
          </label>
          <input
            id="invite-code-input"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="YPL-XXXXXX"
            autoFocus
            className="w-full px-3 py-2 text-sm font-mono font-bold uppercase text-neutral-950 bg-white border-2 border-neutral-950 focus:outline-none focus:bg-[#FEF9C3]"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-red-950">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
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
            className="block text-xs font-bold text-neutral-950 mb-1.5"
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
            className="w-full px-3 py-2 text-sm font-medium text-neutral-950 bg-white border-2 border-neutral-950 focus:outline-none focus:bg-[#FEF9C3]"
          />
          {previewSlug && (
            <p className="text-xs font-mono font-semibold text-neutral-700 mt-1">
              Channel URL slug: #{previewSlug}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="channel-desc-input"
            className="block text-xs font-bold text-neutral-950 mb-1.5"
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
            className="w-full px-3 py-2 text-sm font-medium text-neutral-950 bg-white border-2 border-neutral-950 focus:outline-none focus:bg-[#FEF9C3]"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-red-950">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap shrink-0"
          >
            {submitting ? 'Creating...' : 'Create Channel'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
