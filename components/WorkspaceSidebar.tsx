'use client';

import React from 'react';
import { Check, Copy, Hash, LogOut, Plus, UserPlus, X } from 'lucide-react';
import type { ChannelItem, WorkspaceSummary } from '@/lib/chat-logic';
import type { FormattedAuthError } from '@/lib/firebase-auth-error';
import type { WorkspaceModalKind } from '@/hooks/useWorkspaceData';
import { UserAvatar } from './UserAvatar';
import { YaplyLogo } from './YaplyLogo';

interface WorkspaceSidebarProps {
  mode: 'live' | 'demo';
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeUser: {
    uid: string;
    displayName: string;
    photoURL: string;
  };
  workspaces: WorkspaceSummary[];
  activeWorkspaceId: string;
  activeWorkspace: WorkspaceSummary | null;
  channels: ChannelItem[];
  activeChannelId: string;
  loadingChannels: boolean;
  copiedInvite: boolean;
  signingIn: boolean;
  authError: string | null;
  authErrorInfo: FormattedAuthError | null;
  onSelectWorkspace: (workspaceId: string) => void;
  onSelectChannel: (channelId: string) => void;
  onCopyInvite: () => void;
  onOpenModal: (kind: WorkspaceModalKind) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onExitDemo?: () => void;
}

export function WorkspaceSidebar({
  mode,
  mobileOpen,
  onCloseMobile,
  activeUser,
  workspaces,
  activeWorkspaceId,
  activeWorkspace,
  channels,
  activeChannelId,
  loadingChannels,
  copiedInvite,
  signingIn,
  authError,
  authErrorInfo,
  onSelectWorkspace,
  onSelectChannel,
  onCopyInvite,
  onOpenModal,
  onSignIn,
  onSignOut,
  onExitDemo,
}: WorkspaceSidebarProps) {
  return (
    <aside
      aria-label="Workspaces and channels"
      className={`fixed inset-y-0 left-0 z-40 w-[256px] shrink-0 bg-[#F4EFE6] border-r-2 border-neutral-950 flex flex-col transition-transform duration-150 lg:static lg:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand and Workspace Switcher */}
      <div className="p-3.5 border-b-2 border-neutral-950 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <YaplyLogo compact />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation sidebar"
            className="p-1 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <label htmlFor="workspace-select" className="sr-only">
          Active Workspace
        </label>
        <select
          id="workspace-select"
          value={activeWorkspaceId}
          onChange={(e) => onSelectWorkspace(e.target.value)}
          className="w-full px-2.5 py-1.5 text-sm font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] focus:outline-none focus:bg-[#FEF9C3]"
        >
          {workspaces.map((ws) => (
            <option key={ws.id} value={ws.id}>
              {ws.name}
            </option>
          ))}
        </select>

        {activeWorkspace?.inviteCode && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono font-bold text-neutral-700 truncate">
              Code: <span className="text-neutral-950">{activeWorkspace.inviteCode}</span>
            </span>
            <button
              type="button"
              onClick={onCopyInvite}
              aria-label="Copy workspace invite code"
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold text-neutral-950 bg-white border border-neutral-950 hover:bg-[#FFE500] transition-colors whitespace-nowrap shrink-0"
            >
              {copiedInvite ? (
                <Check className="w-3 h-3 text-emerald-700" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedInvite ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenModal('create-workspace')}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FFE500] transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Room</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('join-workspace')}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#BAE6FD] transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Join Code</span>
          </button>
        </div>
      </div>

      {/* Channels List */}
      <nav aria-label="Workspace channels" className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="flex items-center justify-between px-1 pb-1">
          <span className="text-xs font-bold text-neutral-700">Channels</span>
          <button
            type="button"
            onClick={() => onOpenModal('create-channel')}
            aria-label="Create new channel"
            title="Create channel"
            className="p-1 text-neutral-950 bg-white border border-neutral-950 hover:bg-[#FFE500] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingChannels ? (
          <div className="space-y-1.5 px-1">
            <div className="h-8 bg-white border-2 border-neutral-950 animate-pulse" />
            <div className="h-8 bg-white border-2 border-neutral-950 animate-pulse" />
          </div>
        ) : (
          channels.map((ch) => {
            const isActive = ch.id === activeChannelId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChannel(ch.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-2 px-2.5 py-2 text-sm transition-colors text-left border-2 ${
                  isActive
                    ? 'bg-[#FFE500] text-neutral-950 font-bold border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A]'
                    : 'text-neutral-800 font-medium hover:text-neutral-950 hover:bg-white border-transparent'
                }`}
              >
                <Hash className="w-4 h-4 shrink-0 text-neutral-950" />
                <span className="truncate">{ch.name}</span>
              </button>
            );
          })
        )}
      </nav>

      {/* Account Footer */}
      <div className="p-3 border-t-2 border-neutral-950 bg-white space-y-2">
        {mode === 'demo' && (
          <>
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="w-full px-3 py-1.5 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap"
            >
              {signingIn ? 'Connecting...' : 'Sign in with Google'}
            </button>
            {authError && (
              <div
                role="alert"
                className="p-2 bg-[#FEE2E2] border border-neutral-950 text-[11px] font-semibold text-red-950 leading-snug space-y-1.5"
              >
                <p>{authError}</p>
                {authErrorInfo?.localLoopbackFixUrl && (
                  <a
                    href={authErrorInfo.localLoopbackFixUrl}
                    className="inline-block px-2 py-0.5 bg-[#FFE500] border border-neutral-950 text-neutral-950 font-bold"
                  >
                    Open localhost
                  </a>
                )}
                {authErrorInfo?.firebaseSettingsUrl && (
                  <a
                    href={authErrorInfo.firebaseSettingsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-2 py-0.5 bg-white border border-neutral-950 text-neutral-950 font-bold"
                  >
                    Firebase Authorized Domains
                  </a>
                )}
              </div>
            )}
          </>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <UserAvatar
              name={activeUser.displayName}
              photoUrl={activeUser.photoURL}
              size={28}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-neutral-950 truncate">
                {activeUser.displayName}
              </p>
              <p className="text-[11px] font-medium text-neutral-600 truncate">
                {mode === 'live' ? 'Synced' : 'Demo Preview'}
              </p>
            </div>
          </div>

          {mode === 'live' ? (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="p-1.5 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] transition-colors shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          ) : (
            onExitDemo && (
              <button
                type="button"
                onClick={onExitDemo}
                aria-label="Exit demo preview"
                className="px-2 py-1 text-[11px] font-bold text-neutral-950 bg-white border border-neutral-950 hover:bg-[#F4EFE6] transition-colors shrink-0 whitespace-nowrap"
              >
                Exit
              </button>
            )
          )}
        </div>
      </div>
    </aside>
  );
}
