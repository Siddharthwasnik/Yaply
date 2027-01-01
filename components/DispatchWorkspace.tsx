'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Hash,
  LogOut,
  Menu,
  Pin,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  filterMessagesByQuery,
  formatDayLabel,
  formatShortTime,
  getPinnedMessages,
  toggleReactionForUser,
  type ChannelItem,
  type ChatMessage,
  type SummaryDigest,
  type ThreadReplyItem,
  type WorkspaceSummary,
} from '@/lib/chat-logic';
import {
  createWorkspace,
  createWorkspaceChannel,
  fetchUserWorkspaces,
  fetchWorkspaceChannels,
  joinWorkspaceByInvite,
  removeChannelMessage,
  sendChannelMessage,
  sendThreadReply,
  subscribeChannelMessages,
  subscribeThreadReplies,
  toggleMessagePin,
  updateMessageReactions,
  updateMessageText,
} from '@/lib/firestore-chat';
import {
  DEMO_CHANNELS,
  DEMO_MESSAGES,
  DEMO_REPLIES,
  DEMO_USER,
  DEMO_WORKSPACES,
} from '@/lib/demo-seed';
import type { FormattedAuthError } from '@/lib/firebase-auth-error';
import { generateInviteCode, generateSlugId, type ReactionKey } from '@/lib/validation';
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
import { UserAvatar } from './UserAvatar';
import { YaplyLogo } from './YaplyLogo';

interface DispatchWorkspaceProps {
  mode: 'live' | 'demo';
  firebaseUser: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onExitDemo?: () => void;
  signingIn?: boolean;
  authError?: string | null;
  authErrorInfo?: FormattedAuthError | null;
}

export function DispatchWorkspace({
  mode,
  firebaseUser,
  onSignIn,
  onSignOut,
  onExitDemo,
  signingIn = false,
  authError = null,
  authErrorInfo = null,
}: DispatchWorkspaceProps) {
  const activeUser = useMemo(() => {
    if (mode === 'live' && firebaseUser) {
      return {
        uid: firebaseUser.uid,
        displayName:
          firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Teammate',
        photoURL: firebaseUser.photoURL || '',
      };
    }
    return DEMO_USER;
  }, [mode, firebaseUser]);

  // Workspace & Channel State
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>(
    mode === 'demo' ? DEMO_WORKSPACES : [],
  );
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(
    mode === 'demo' ? DEMO_WORKSPACES[0].id : '',
  );
  const [loadedWorkspacesForUid, setLoadedWorkspacesForUid] = useState<string>('');

  const [channels, setChannels] = useState<ChannelItem[]>(
    mode === 'demo' ? DEMO_CHANNELS[DEMO_WORKSPACES[0].id] : [],
  );
  const [activeChannelId, setActiveChannelId] = useState<string>(
    mode === 'demo' ? DEMO_CHANNELS[DEMO_WORKSPACES[0].id][0].id : '',
  );
  const [loadedChannelsForWs, setLoadedChannelsForWs] = useState<string>('');

  // Demo local stores (only active in mode === 'demo')
  const [demoChannelsMap, setDemoChannelsMap] =
    useState<Record<string, ChannelItem[]>>(DEMO_CHANNELS);
  const [demoMessagesMap, setDemoMessagesMap] =
    useState<Record<string, ChatMessage[]>>(DEMO_MESSAGES);
  const [demoRepliesMap, setDemoRepliesMap] =
    useState<Record<string, ThreadReplyItem[]>>(DEMO_REPLIES);

  // Live Channel Messages
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const [loadedMessagesForKey, setLoadedMessagesForKey] = useState<string>('');

  // Active Thread & Pinned Drawer
  const [activeThreadMessageId, setActiveThreadMessageId] = useState<string | null>(null);
  const [liveThreadReplies, setLiveThreadReplies] = useState<ThreadReplyItem[]>([]);
  const [loadedRepliesForKey, setLoadedRepliesForKey] = useState<string>('');
  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);

  const loadingWorkspaces =
    mode === 'live' && Boolean(firebaseUser) && loadedWorkspacesForUid !== firebaseUser?.uid;
  const loadingChannels =
    mode === 'live' && Boolean(activeWorkspaceId) && loadedChannelsForWs !== activeWorkspaceId;
  const activeMessagesKey =
    activeWorkspaceId && activeChannelId ? `${activeWorkspaceId}:${activeChannelId}` : '';
  const loadingMessages =
    mode === 'live' && Boolean(activeMessagesKey) && loadedMessagesForKey !== activeMessagesKey;
  const activeRepliesKey =
    activeMessagesKey && activeThreadMessageId
      ? `${activeMessagesKey}:${activeThreadMessageId}`
      : '';
  const loadingReplies =
    mode === 'live' && Boolean(activeRepliesKey) && loadedRepliesForKey !== activeRepliesKey;

  // Search, AI Summary, Mobile Sidebar, Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [channelDigest, setChannelDigest] = useState<SummaryDigest | null>(null);
  const [summarizingChannel, setSummarizingChannel] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [modalKind, setModalKind] = useState<
    null | 'create-workspace' | 'join-workspace' | 'create-channel'
  >(null);

  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) || null,
    [workspaces, activeWorkspaceId],
  );

  const activeChannel = useMemo(
    () => channels.find((c) => c.id === activeChannelId) || null,
    [channels, activeChannelId],
  );

  const messages = useMemo(() => {
    if (mode === 'demo') {
      return demoMessagesMap[`${activeWorkspaceId}:${activeChannelId}`] ?? [];
    }
    return liveMessages;
  }, [mode, demoMessagesMap, activeWorkspaceId, activeChannelId, liveMessages]);

  const filteredMessages = useMemo(
    () => filterMessagesByQuery(messages, searchQuery),
    [messages, searchQuery],
  );

  const pinnedMessages = useMemo(() => getPinnedMessages(messages), [messages]);

  const activeThreadParent = useMemo(
    () => messages.find((m) => m.id === activeThreadMessageId) || null,
    [messages, activeThreadMessageId],
  );

  const activeThreadReplies = useMemo(() => {
    if (!activeThreadMessageId) return [];
    if (mode === 'demo') {
      return demoRepliesMap[activeThreadMessageId] ?? [];
    }
    return liveThreadReplies;
  }, [mode, activeThreadMessageId, demoRepliesMap, liveThreadReplies]);

  const selectWorkspace = (workspaceId: string) => {
    setActiveWorkspaceId(workspaceId);
    setChannelDigest(null);
    setSummaryError(null);
    setActiveThreadMessageId(null);
    setShowPinnedDrawer(false);
    setSearchQuery('');
    if (mode === 'demo') {
      const demoList = demoChannelsMap[workspaceId] ?? [];
      setChannels(demoList);
      setActiveChannelId(demoList[0]?.id || '');
    }
  };

  const selectChannel = (channelId: string) => {
    setActiveChannelId(channelId);
    setChannelDigest(null);
    setSummaryError(null);
    setActiveThreadMessageId(null);
    setMobileSidebarOpen(false);
  };

  // Load workspaces in live mode
  useEffect(() => {
    if (mode !== 'live' || !firebaseUser) return;
    let cancelled = false;
    const uid = firebaseUser.uid;
    fetchUserWorkspaces(uid)
      .then((list) => {
        if (cancelled) return;
        setWorkspaces(list);
        if (list.length > 0) {
          setActiveWorkspaceId((prev) =>
            list.some((w) => w.id === prev) ? prev : list[0].id,
          );
        } else {
          setActiveWorkspaceId('');
        }
        setLoadedWorkspacesForUid(uid);
      })
      .catch((err) => {
        if (!cancelled) {
          setActionError(err instanceof Error ? err.message : 'Unable to load workspaces.');
          setLoadedWorkspacesForUid(uid);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode, firebaseUser]);

  // Load channels when active workspace changes in live mode
  useEffect(() => {
    if (mode !== 'live' || !firebaseUser || !activeWorkspaceId) {
      return;
    }

    let cancelled = false;
    const targetWsId = activeWorkspaceId;
    fetchWorkspaceChannels(targetWsId)
      .then((list) => {
        if (cancelled) return;
        setChannels(list);
        setActiveChannelId((prev) =>
          list.some((c) => c.id === prev) ? prev : list[0]?.id || '',
        );
        setLoadedChannelsForWs(targetWsId);
      })
      .catch((err) => {
        if (!cancelled) {
          setActionError(err instanceof Error ? err.message : 'Unable to load channels.');
          setLoadedChannelsForWs(targetWsId);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode, firebaseUser, activeWorkspaceId]);

  // Subscribe to live channel messages
  useEffect(() => {
    if (mode !== 'live' || !firebaseUser || !activeWorkspaceId || !activeChannelId) {
      return;
    }

    const key = `${activeWorkspaceId}:${activeChannelId}`;
    const unsubscribe = subscribeChannelMessages(
      activeWorkspaceId,
      activeChannelId,
      (nextMessages) => {
        setLiveMessages(nextMessages);
        setLoadedMessagesForKey(key);
      },
    );

    return () => {
      unsubscribe();
    };
  }, [mode, firebaseUser, activeWorkspaceId, activeChannelId]);

  // Subscribe to live thread replies
  useEffect(() => {
    if (
      mode !== 'live' ||
      !firebaseUser ||
      !activeWorkspaceId ||
      !activeChannelId ||
      !activeThreadMessageId
    ) {
      return;
    }

    const key = `${activeWorkspaceId}:${activeChannelId}:${activeThreadMessageId}`;
    const unsubscribe = subscribeThreadReplies(
      activeWorkspaceId,
      activeChannelId,
      activeThreadMessageId,
      (nextReplies) => {
        setLiveThreadReplies(nextReplies);
        setLoadedRepliesForKey(key);
      },
    );

    return () => {
      unsubscribe();
    };
  }, [mode, firebaseUser, activeWorkspaceId, activeChannelId, activeThreadMessageId]);

  const handleCopyInvite = async () => {
    if (!activeWorkspace?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(activeWorkspace.inviteCode);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleCreateWorkspace = async (name: string) => {
    if (mode === 'live' && firebaseUser) {
      const created = await createWorkspace(firebaseUser, name);
      setWorkspaces((prev) => [...prev, created]);
      setActiveWorkspaceId(created.id);
      return;
    }
    const id = generateSlugId(name);
    const inviteCode = generateInviteCode('YPL');
    const created: WorkspaceSummary = { id, name, inviteCode, role: 'owner' };
    const defaultChannel: ChannelItem = {
      id: 'general',
      workspaceId: id,
      name: 'general',
      description: 'Team-wide announcements and daily sync.',
      createdBy: activeUser.uid,
    };
    setWorkspaces((prev) => [...prev, created]);
    setDemoChannelsMap((prev) => ({ ...prev, [id]: [defaultChannel] }));
    setDemoMessagesMap((prev) => ({ ...prev, [`${id}:general`]: [] }));
    setChannels([defaultChannel]);
    setActiveChannelId('general');
    setActiveWorkspaceId(id);
  };

  const handleJoinWorkspace = async (inviteCode: string) => {
    if (mode === 'live' && firebaseUser) {
      const joined = await joinWorkspaceByInvite(firebaseUser, inviteCode);
      setWorkspaces((prev) =>
        prev.some((w) => w.id === joined.id) ? prev : [...prev, joined],
      );
      selectWorkspace(joined.id);
      return;
    }
    const match = workspaces.find((w) => w.inviteCode === inviteCode);
    if (!match) {
      throw new Error('Sign in with Google to join live cloud workspaces by invite code.');
    }
    selectWorkspace(match.id);
  };

  const handleCreateChannel = async (name: string, description: string) => {
    if (!activeWorkspaceId) return;
    if (mode === 'live' && firebaseUser) {
      const created = await createWorkspaceChannel(
        firebaseUser,
        activeWorkspaceId,
        name,
        description,
      );
      setChannels((prev) => [...prev, created]);
      selectChannel(created.id);
      return;
    }
    const created: ChannelItem = {
      id: `${name}-${Math.random().toString(36).slice(2, 5)}`,
      workspaceId: activeWorkspaceId,
      name,
      description,
      createdBy: activeUser.uid,
    };
    const nextList = [...(demoChannelsMap[activeWorkspaceId] ?? []), created];
    setDemoChannelsMap((prev) => ({
      ...prev,
      [activeWorkspaceId]: nextList,
    }));
    setDemoMessagesMap((prev) => ({
      ...prev,
      [`${activeWorkspaceId}:${created.id}`]: [],
    }));
    setChannels(nextList);
    selectChannel(created.id);
  };

  const handleSendMessage = async (text: string) => {
    if (!activeWorkspaceId || !activeChannelId) return;
    if (mode === 'live' && firebaseUser) {
      await sendChannelMessage(firebaseUser, activeWorkspaceId, activeChannelId, text);
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const now = Date.now();
    const key = `${activeWorkspaceId}:${activeChannelId}`;
    const newMsg: ChatMessage = {
      id: generateSlugId('msg'),
      workspaceId: activeWorkspaceId,
      channelId: activeChannelId,
      authorId: activeUser.uid,
      authorName: activeUser.displayName,
      authorPhoto: activeUser.photoURL,
      text,
      replyCount: 0,
      isPinned: false,
      reactions: {},
      createdAtMs: now,
      updatedAtMs: now,
    };
    setDemoMessagesMap((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []), newMsg],
    }));
    setTimeout(() => feedEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
  };

  const handleToggleReaction = async (message: ChatMessage, reactionKey: ReactionKey) => {
    const nextReactions = toggleReactionForUser(
      message.reactions,
      reactionKey,
      activeUser.uid,
    );
    if (mode === 'live') {
      await updateMessageReactions(
        message.workspaceId,
        message.channelId,
        message.id,
        nextReactions,
      );
      return;
    }
    const key = `${message.workspaceId}:${message.channelId}`;
    setDemoMessagesMap((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).map((m) =>
        m.id === message.id ? { ...m, reactions: nextReactions } : m,
      ),
    }));
  };

  const handleTogglePin = async (message: ChatMessage) => {
    const nextPinned = !message.isPinned;
    if (mode === 'live') {
      await toggleMessagePin(
        message.workspaceId,
        message.channelId,
        message.id,
        nextPinned,
      );
      return;
    }
    const key = `${message.workspaceId}:${message.channelId}`;
    setDemoMessagesMap((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).map((m) =>
        m.id === message.id ? { ...m, isPinned: nextPinned } : m,
      ),
    }));
  };

  const handleEditMessage = async (message: ChatMessage, nextText: string) => {
    if (mode === 'live') {
      await updateMessageText(
        message.workspaceId,
        message.channelId,
        message.id,
        nextText,
      );
      return;
    }
    const key = `${message.workspaceId}:${message.channelId}`;
    setDemoMessagesMap((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).map((m) =>
        m.id === message.id ? { ...m, text: nextText, updatedAtMs: Date.now() } : m,
      ),
    }));
  };

  const handleDeleteMessage = async (message: ChatMessage) => {
    if (mode === 'live') {
      await removeChannelMessage(message.workspaceId, message.channelId, message.id);
      if (activeThreadMessageId === message.id) setActiveThreadMessageId(null);
      return;
    }
    const key = `${message.workspaceId}:${message.channelId}`;
    setDemoMessagesMap((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).filter((m) => m.id !== message.id),
    }));
    if (activeThreadMessageId === message.id) setActiveThreadMessageId(null);
  };

  const handleSendThreadReply = async (text: string) => {
    if (!activeThreadParent) return;
    if (mode === 'live' && firebaseUser) {
      await sendThreadReply(
        firebaseUser,
        activeThreadParent.workspaceId,
        activeThreadParent.channelId,
        activeThreadParent.id,
        text,
      );
      return;
    }
    const now = Date.now();
    const newReply: ThreadReplyItem = {
      id: generateSlugId('rep'),
      workspaceId: activeThreadParent.workspaceId,
      channelId: activeThreadParent.channelId,
      messageId: activeThreadParent.id,
      authorId: activeUser.uid,
      authorName: activeUser.displayName,
      authorPhoto: activeUser.photoURL,
      text,
      createdAtMs: now,
      updatedAtMs: now,
    };
    setDemoRepliesMap((prev) => ({
      ...prev,
      [activeThreadParent.id]: [...(prev[activeThreadParent.id] ?? []), newReply],
    }));
    const key = `${activeThreadParent.workspaceId}:${activeThreadParent.channelId}`;
    setDemoMessagesMap((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).map((m) =>
        m.id === activeThreadParent.id ? { ...m, replyCount: m.replyCount + 1 } : m,
      ),
    }));
  };

  const handleSummarizeChannel = async () => {
    if (!activeChannel || messages.length === 0) return;
    setSummaryError(null);
    setSummarizingChannel(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'channel',
          channelName: activeChannel.name,
          messages: messages.map((m) => ({
            authorName: m.authorName,
            text: m.text,
            timestamp: formatShortTime(m.createdAtMs),
          })),
        }),
      });
      const data = (await res.json()) as { digest?: SummaryDigest; error?: string };
      if (!res.ok || !data.digest) {
        throw new Error(data.error || 'Failed to summarize channel.');
      }
      setChannelDigest(data.digest);
    } catch (error) {
      setSummaryError(
        error instanceof Error ? error.message : 'Unable to summarize channel.',
      );
    } finally {
      setSummarizingChannel(false);
    }
  };

  const contextMessages = useMemo(
    () =>
      messages.map((m) => ({
        authorName: m.authorName,
        text: m.text,
        timestamp: formatShortTime(m.createdAtMs),
      })),
    [messages],
  );

  // Empty Workspace Onboarding (for new live Google Sign-In users)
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
              <p role="alert" className="text-xs font-semibold text-red-950 bg-[#FEE2E2] border-2 border-neutral-950 p-3">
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
            onCreate={handleCreateWorkspace}
          />
        )}
        {modalKind === 'join-workspace' && (
          <JoinWorkspaceModal
            onClose={() => setModalKind(null)}
            onJoin={handleJoinWorkspace}
          />
        )}
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-[#FFFDF7] text-neutral-950 flex overflow-hidden">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-neutral-950/40 lg:hidden"
        />
      )}

      {/* Left Sidebar (264px on desktop) */}
      <aside
        aria-label="Workspaces and channels"
        className={`fixed inset-y-0 left-0 z-40 w-[264px] shrink-0 bg-[#F4EFE6] border-r-2 border-neutral-950 flex flex-col transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand + Workspace Selector */}
        <div className="p-4 border-b-2 border-neutral-950 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <YaplyLogo compact />
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation sidebar"
              className="p-1 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            <label htmlFor="workspace-select" className="sr-only">
              Active Workspace
            </label>
            <select
              id="workspace-select"
              value={activeWorkspaceId}
              onChange={(e) => selectWorkspace(e.target.value)}
              className="w-full px-2.5 py-1.5 text-sm font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] focus:outline-none focus:bg-[#FEF9C3]"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>

            {activeWorkspace?.inviteCode && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A]">
                <div className="min-w-0">
                  <span className="block text-[11px] font-bold text-neutral-600">Invite Code</span>
                  <span className="block text-xs font-mono font-bold text-neutral-950 truncate">
                    {activeWorkspace.inviteCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyInvite()}
                  aria-label="Copy workspace invite code"
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold text-neutral-950 bg-[#F4EFE6] border border-neutral-950 hover:bg-[#FFE500] transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedInvite ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedInvite ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setModalKind('create-workspace')}
                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFE500] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Room</span>
              </button>
              <button
                type="button"
                onClick={() => setModalKind('join-workspace')}
                className="inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#BAE6FD] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Join Code</span>
              </button>
            </div>
          </div>
        </div>

        {/* Channels Navigation */}
        <nav aria-label="Workspace channels" className="flex-1 overflow-y-auto p-3 space-y-1.5">
          <div className="flex items-center justify-between px-1 py-1">
            <span className="text-xs font-bold text-neutral-700">Channels</span>
            <button
              type="button"
              onClick={() => setModalKind('create-channel')}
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
                  onClick={() => selectChannel(ch.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 text-sm transition-all text-left border-2 ${
                    isActive
                      ? 'bg-[#FFE500] text-neutral-950 font-bold border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A]'
                      : 'text-neutral-800 font-medium hover:text-neutral-950 hover:bg-white border-transparent hover:border-neutral-950'
                  }`}
                >
                  <Hash className="w-4 h-4 shrink-0 text-neutral-950" />
                  <span className="truncate">{ch.name}</span>
                </button>
              );
            })
          )}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t-2 border-neutral-950 bg-white space-y-2.5">
          {mode === 'demo' && (
            <div className="p-2.5 bg-[#FEF9C3] border-2 border-neutral-950 space-y-2">
              <p className="text-xs font-medium text-neutral-900 leading-snug">
                Preview mode uses sample workspace data locally.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="w-full px-3 py-1.5 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-60 transition-all whitespace-nowrap"
              >
                {signingIn ? 'Connecting...' : 'Sign in with Google to sync'}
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
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatar
                name={activeUser.displayName}
                photoUrl={activeUser.photoURL}
                size={32}
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-neutral-950 truncate">
                  {activeUser.displayName}
                </p>
                <p className="text-[11px] font-medium text-neutral-600 truncate">
                  {mode === 'live' ? 'Cloud Synced' : 'Demo Preview'}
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
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              onExitDemo && (
                <button
                  type="button"
                  onClick={onExitDemo}
                  aria-label="Exit demo preview"
                  title="Back to landing"
                  className="px-2 py-1 text-[11px] font-bold text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#F4EFE6] transition-colors shrink-0 whitespace-nowrap"
                >
                  Landing
                </button>
              )
            )}
          </div>
        </div>
      </aside>

      {/* Center Channel Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-[#FFFDF7]">
        {/* Workspace Top Bar */}
        <header className="px-4 lg:px-6 py-3 border-b-2 border-neutral-950 bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="p-1.5 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FFE500] lg:hidden shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-bold text-neutral-950 whitespace-nowrap">
                <span className="text-neutral-600 font-semibold truncate hidden sm:inline">
                  {activeWorkspace?.name || 'Workspace'}
                </span>
                <span aria-hidden="true" className="text-neutral-400 hidden sm:inline">
                  /
                </span>
                <span className="inline-flex items-center gap-1 truncate">
                  <Hash className="w-3.5 h-3.5 text-neutral-950 shrink-0" />
                  <span className="truncate">{activeChannel?.name || 'general'}</span>
                </span>
              </div>
              {activeChannel?.description && (
                <p className="text-xs font-medium text-neutral-600 truncate max-w-xs xl:max-w-md">
                  {activeChannel.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Search Input */}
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
                placeholder="Search channel..."
                className="w-36 xl:w-52 pl-8 pr-3 py-1.5 text-xs font-medium text-neutral-950 bg-[#F4EFE6] border-2 border-neutral-950 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Pinned Messages Toggle */}
            <button
              type="button"
              onClick={() => {
                setActiveThreadMessageId(null);
                setShowPinnedDrawer((prev) => !prev);
              }}
              aria-expanded={showPinnedDrawer}
              aria-label={`Pinned messages (${pinnedMessages.length})`}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap shrink-0 ${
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

            {/* Primary AI Action */}
            <button
              type="button"
              onClick={() => void handleSummarizeChannel()}
              disabled={summarizingChannel || messages.length === 0}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold text-neutral-950 bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFD600] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:bg-[#E7E2D8] disabled:text-neutral-600 disabled:shadow-none disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{summarizingChannel ? 'Summarizing...' : 'Summarize'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Search Bar */}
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

        {/* Message Stream */}
        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-5 space-y-4">
          {actionError && (
            <div
              role="alert"
              className="p-3 border-2 border-neutral-950 bg-[#FEE2E2] text-xs font-semibold text-red-950 shadow-[3px_3px_0px_0px_#0A0A0A] flex items-center justify-between gap-2"
            >
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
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
                onClick={() => setSummaryError(null)}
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
              onDismiss={() => setChannelDigest(null)}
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
                      onOpenThread={(target) => {
                        setShowPinnedDrawer(false);
                        setActiveThreadMessageId(target.id);
                      }}
                      onToggleReaction={(target, key) =>
                        void handleToggleReaction(target, key)
                      }
                      onTogglePin={(target) => void handleTogglePin(target)}
                      onEditMessage={handleEditMessage}
                      onDeleteMessage={(target) => void handleDeleteMessage(target)}
                    />
                  </React.Fragment>
                );
              })}
            </div>
          )}
          <div ref={feedEndRef} />
        </main>

        {/* Bottom Composer */}
        <footer className="px-4 lg:px-8 py-4 border-t-2 border-neutral-950 bg-white">
          <Composer
            placeholder={`Message #${activeChannel?.name || 'general'}`}
            channelName={activeChannel?.name || 'general'}
            contextMessages={contextMessages}
            onSend={handleSendMessage}
          />
        </footer>
      </div>

      {/* Right Slide-Over Thread Drawer */}
      {activeThreadParent && activeChannel && (
        <ThreadDrawer
          parentMessage={activeThreadParent}
          channelName={activeChannel.name}
          replies={activeThreadReplies}
          loading={loadingReplies}
          onClose={() => setActiveThreadMessageId(null)}
          onSendReply={handleSendThreadReply}
        />
      )}

      {/* Right Slide-Over Pinned Drawer */}
      {showPinnedDrawer && activeChannel && !activeThreadParent && (
        <PinnedDrawer
          channelName={activeChannel.name}
          pinnedMessages={pinnedMessages}
          onClose={() => setShowPinnedDrawer(false)}
          onUnpin={(msg) => void handleTogglePin(msg)}
          onOpenThread={(msg) => {
            setShowPinnedDrawer(false);
            setActiveThreadMessageId(msg.id);
          }}
        />
      )}

      {/* Modals */}
      {modalKind === 'create-workspace' && (
        <CreateWorkspaceModal
          onClose={() => setModalKind(null)}
          onCreate={handleCreateWorkspace}
        />
      )}
      {modalKind === 'join-workspace' && (
        <JoinWorkspaceModal
          onClose={() => setModalKind(null)}
          onJoin={handleJoinWorkspace}
        />
      )}
      {modalKind === 'create-channel' && (
        <CreateChannelModal
          onClose={() => setModalKind(null)}
          onCreate={handleCreateChannel}
        />
      )}
    </div>
  );
}
