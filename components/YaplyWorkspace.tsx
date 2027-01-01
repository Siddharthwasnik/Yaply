'use client';

import React, { useState } from 'react';
import { Hash, LogOut, Menu, Pin, Plus, Search, Sparkles, UserPlus, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { formatDayLabel } from '@/lib/chat-logic';
import type { FormattedAuthError } from '@/lib/firebase-auth-error';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { Composer } from './Composer';
import { MessageRow } from './MessageRow';
import { PinnedDrawer } from './PinnedDrawer';
import { SummaryCard } from './SummaryCard';
import { ThreadDrawer } from './ThreadDrawer';
import {
  CreateChannelModal,
  CreateWorkspaceModal,
  JoinWorkspaceModal,
} from './WorkspaceModals';
import { WorkspaceSidebar } from './WorkspaceSidebar';

interface YaplyWorkspaceProps {
  mode: 'live' | 'demo';
  firebaseUser: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onExitDemo?: () => void;
  signingIn?: boolean;
  authError?: string | null;
  authErrorInfo?: FormattedAuthError | null;
}

export function YaplyWorkspace({
  mode,
  firebaseUser,
  onSignIn,
  onSignOut,
  onExitDemo,
  signingIn = false,
  authError = null,
  authErrorInfo = null,
}: YaplyWorkspaceProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const {
    activeUser,
    workspaces,
    activeWorkspaceId,
    activeWorkspace,
    channels,
    activeChannelId,
    activeChannel,
    messages,
    filteredMessages,
    pinnedMessages,
    activeThreadMessageId,
    activeThreadParent,
    activeThreadReplies,
    contextMessages,
    loadingWorkspaces,
    loadingChannels,
    loadingMessages,
    loadingReplies,
    searchQuery,
    setSearchQuery,
    channelDigest,
    summarizingChannel,
    summaryError,
    actionError,
    copiedInvite,
    modalKind,
    setModalKind,
    showPinnedDrawer,
    feedEndRef,
    selectWorkspace,
    selectChannel,
    copyInvite,
    createNewWorkspace,
    joinExistingWorkspace,
    createNewChannel,
    sendMessage,
    toggleReaction,
    togglePin,
    editMessage,
    deleteMessage,
    sendReply,
    summarizeChannel,
    openThread,
    closeThread,
    togglePinnedDrawer,
    closePinnedDrawer,
    dismissActionError,
    dismissSummaryError,
    dismissDigest,
  } = useWorkspaceData({ mode, firebaseUser });

  // Onboarding state for newly signed-in users without any workspaces yet
  if (mode === 'live' && !loadingWorkspaces && workspaces.length === 0) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex flex-col">
        <header className="bg-white border-b-2 border-neutral-950 px-6 py-4 flex items-center justify-between gap-4">
          <span className="text-xl font-extrabold tracking-tight text-neutral-950 font-display whitespace-nowrap">
            Yaply
          </span>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-neutral-800 hidden sm:inline">
              {activeUser.displayName}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-neutral-950 border-2 border-neutral-950 bg-white shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FEE2E2] transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border-2 border-neutral-950 shadow-[6px_6px_0px_0px_#0A0A0A] p-7 space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-neutral-950 [text-wrap:balance] mb-2">
                Set up your team workspace
              </h1>
              <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                Create a new workspace room for your team or join an existing room using a
                shared invite code.
              </p>
            </div>

            {actionError && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-950 bg-[#FEE2E2] border-2 border-neutral-950 p-3"
              >
                {actionError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setModalKind('create-workspace')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Create Workspace</span>
              </button>

              <button
                type="button"
                onClick={() => setModalKind('join-workspace')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[3px_3px_0px_0px_#0A0A0A] hover:bg-[#F4EFE6] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Join with Code</span>
              </button>
            </div>
          </div>
        </main>

        {modalKind === 'create-workspace' && (
          <CreateWorkspaceModal
            onClose={() => setModalKind(null)}
            onCreate={createNewWorkspace}
          />
        )}
        {modalKind === 'join-workspace' && (
          <JoinWorkspaceModal
            onClose={() => setModalKind(null)}
            onJoin={joinExistingWorkspace}
          />
        )}
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-[#FFFDF7] text-neutral-950 flex overflow-hidden">
      {mobileSidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-neutral-950/40 lg:hidden"
        />
      )}

      <WorkspaceSidebar
        mode={mode}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        activeUser={activeUser}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        activeWorkspace={activeWorkspace}
        channels={channels}
        activeChannelId={activeChannelId}
        loadingChannels={loadingChannels}
        copiedInvite={copiedInvite}
        signingIn={signingIn}
        authError={authError}
        authErrorInfo={authErrorInfo}
        onSelectWorkspace={selectWorkspace}
        onSelectChannel={(channelId) => {
          selectChannel(channelId);
          setMobileSidebarOpen(false);
        }}
        onCopyInvite={() => void copyInvite()}
        onOpenModal={setModalKind}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
        onExitDemo={onExitDemo}
      />

      {/* Main Channel Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-[#FFFDF7]">
        <header className="px-4 lg:px-6 py-2.5 border-b-2 border-neutral-950 bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="p-1.5 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FFE500] lg:hidden shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <h1 className="inline-flex items-center gap-1 text-sm font-bold text-neutral-950 truncate">
              <Hash className="w-4 h-4 text-neutral-950 shrink-0" />
              <span className="truncate">{activeChannel?.name || 'general'}</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden md:block">
              <label htmlFor="channel-search-input" className="sr-only">
                Search messages in channel
              </label>
              <Search className="w-3.5 h-3.5 text-neutral-700 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="channel-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-40 xl:w-48 pl-8 pr-3 py-1 text-xs font-medium text-neutral-950 bg-[#F4EFE6] border-2 border-neutral-950 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Toggle message search"
              aria-expanded={mobileSearchOpen}
              className={`p-1.5 border-2 border-neutral-950 md:hidden shrink-0 ${
                mobileSearchOpen ? 'bg-[#FFE500] text-neutral-950' : 'bg-white text-neutral-950'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={togglePinnedDrawer}
              aria-expanded={showPinnedDrawer}
              aria-label={`Pinned messages (${pinnedMessages.length})`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold border-2 border-neutral-950 transition-colors whitespace-nowrap shrink-0 ${
                showPinnedDrawer
                  ? 'bg-neutral-950 text-white'
                  : 'bg-white text-neutral-950 hover:bg-[#F4EFE6]'
              }`}
            >
              <Pin className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                <span className="hidden sm:inline">Pinned </span>({pinnedMessages.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => void summarizeChannel()}
              disabled={summarizingChannel || messages.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:bg-[#E7E2D8] disabled:text-neutral-600 disabled:shadow-none disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{summarizingChannel ? 'Summarizing...' : 'Summarize'}</span>
            </button>
          </div>
        </header>

        {mobileSearchOpen && (
          <div className="px-4 py-2 border-b-2 border-neutral-950 bg-[#F4EFE6] md:hidden">
            <div className="relative">
              <label htmlFor="mobile-channel-search" className="sr-only">
                Search messages
              </label>
              <Search className="w-3.5 h-3.5 text-neutral-700 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="mobile-channel-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="w-full pl-8 pr-3 py-1.5 text-xs font-medium text-neutral-950 bg-white border-2 border-neutral-950 focus:outline-none"
              />
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-5 space-y-4">
          {actionError && (
            <div
              role="alert"
              className="p-3 border-2 border-neutral-950 bg-[#FEE2E2] text-xs font-semibold text-red-950 shadow-[3px_3px_0px_0px_#0A0A0A] flex items-center justify-between gap-2"
            >
              <span>{actionError}</span>
              <button
                type="button"
                onClick={dismissActionError}
                aria-label="Dismiss error"
                className="p-1 bg-white border border-neutral-950 hover:bg-neutral-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {summaryError && (
            <div
              role="alert"
              className="p-3 border-2 border-neutral-950 bg-[#FEE2E2] text-xs font-semibold text-red-950 shadow-[3px_3px_0px_0px_#0A0A0A] flex items-center justify-between gap-2"
            >
              <span>{summaryError}</span>
              <button
                type="button"
                onClick={dismissSummaryError}
                aria-label="Dismiss summary error"
                className="p-1 bg-white border border-neutral-950 hover:bg-neutral-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {channelDigest && activeChannel && (
            <SummaryCard
              title={`#${activeChannel.name} Summary`}
              digest={channelDigest}
              onDismiss={dismissDigest}
            />
          )}

          {loadingMessages ? (
            <div className="space-y-4 py-2">
              <div className="h-16 bg-white border-2 border-neutral-950 animate-pulse" />
              <div className="h-16 bg-white border-2 border-neutral-950 animate-pulse" />
              <div className="h-16 bg-white border-2 border-neutral-950 animate-pulse" />
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="border-2 border-neutral-950 bg-white shadow-[4px_4px_0px_0px_#0A0A0A] p-8 text-center max-w-md mx-auto my-12 space-y-2">
              <Hash className="w-5 h-5 text-neutral-950 mx-auto" />
              <h2 className="text-base font-bold text-neutral-950">
                {searchQuery
                  ? 'No matching messages'
                  : `Welcome to #${activeChannel?.name || 'channel'}`}
              </h2>
              <p className="text-sm font-medium text-neutral-700">
                {searchQuery
                  ? `No messages matched "${searchQuery}". Try another keyword.`
                  : 'Post the first update below to start collaborating with your team.'}
              </p>
            </div>
          ) : (
            <div className="divide-y-2 divide-neutral-950/15">
              {filteredMessages.map((msg, idx) => {
                const prev = idx > 0 ? filteredMessages[idx - 1] : null;
                const dayLabel = formatDayLabel(msg.createdAtMs);
                const prevDayLabel = prev ? formatDayLabel(prev.createdAtMs) : null;
                const showDayHeader = dayLabel !== prevDayLabel;

                return (
                  <React.Fragment key={msg.id}>
                    {showDayHeader && (
                      <div className="py-3 flex items-center gap-3 first:pt-0">
                        <span className="text-xs font-mono font-bold text-neutral-700 whitespace-nowrap">
                          {dayLabel}
                        </span>
                        <div className="h-[2px] bg-neutral-950 flex-1" />
                      </div>
                    )}
                    <MessageRow
                      message={msg}
                      currentUserId={activeUser.uid}
                      isThreadActive={activeThreadMessageId === msg.id}
                      onOpenThread={(target) => openThread(target.id)}
                      onToggleReaction={(target, key) => void toggleReaction(target, key)}
                      onTogglePin={(target) => void togglePin(target)}
                      onEditMessage={editMessage}
                      onDeleteMessage={(target) => void deleteMessage(target)}
                    />
                  </React.Fragment>
                );
              })}
            </div>
          )}
          <div ref={feedEndRef} />
        </main>

        <footer className="px-4 lg:px-8 py-4 border-t-2 border-neutral-950 bg-white">
          <Composer
            placeholder={`Message #${activeChannel?.name || 'general'}`}
            channelName={activeChannel?.name || 'general'}
            contextMessages={contextMessages}
            onSend={sendMessage}
          />
        </footer>
      </div>

      {activeThreadParent && activeChannel && (
        <ThreadDrawer
          parentMessage={activeThreadParent}
          channelName={activeChannel.name}
          replies={activeThreadReplies}
          loading={loadingReplies}
          onClose={closeThread}
          onSendReply={sendReply}
        />
      )}

      {showPinnedDrawer && activeChannel && !activeThreadParent && (
        <PinnedDrawer
          channelName={activeChannel.name}
          pinnedMessages={pinnedMessages}
          onClose={closePinnedDrawer}
          onUnpin={(msg) => void togglePin(msg)}
          onOpenThread={(msg) => openThread(msg.id)}
        />
      )}

      {modalKind === 'create-workspace' && (
        <CreateWorkspaceModal
          onClose={() => setModalKind(null)}
          onCreate={createNewWorkspace}
        />
      )}
      {modalKind === 'join-workspace' && (
        <JoinWorkspaceModal
          onClose={() => setModalKind(null)}
          onJoin={joinExistingWorkspace}
        />
      )}
      {modalKind === 'create-channel' && (
        <CreateChannelModal
          onClose={() => setModalKind(null)}
          onCreate={createNewChannel}
        />
      )}
    </div>
  );
}
