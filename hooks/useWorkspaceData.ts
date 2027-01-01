'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  filterMessagesByQuery,
  getPinnedMessages,
  formatShortTime,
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
import { generateInviteCode, generateSlugId, type ReactionKey } from '@/lib/validation';

export type WorkspaceModalKind =
  | null
  | 'create-workspace'
  | 'join-workspace'
  | 'create-channel';

interface UseWorkspaceDataOptions {
  mode: 'live' | 'demo';
  firebaseUser: User | null;
}

export function useWorkspaceData({ mode, firebaseUser }: UseWorkspaceDataOptions) {
  const firebaseUid = firebaseUser?.uid ?? '';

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

  // Local sample data store used in demo preview mode
  const [demoChannelsMap, setDemoChannelsMap] =
    useState<Record<string, ChannelItem[]>>(DEMO_CHANNELS);
  const [demoMessagesMap, setDemoMessagesMap] =
    useState<Record<string, ChatMessage[]>>(DEMO_MESSAGES);
  const [demoRepliesMap, setDemoRepliesMap] =
    useState<Record<string, ThreadReplyItem[]>>(DEMO_REPLIES);

  // Live Firestore collections
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const [loadedMessagesForKey, setLoadedMessagesForKey] = useState<string>('');
  const [activeThreadMessageId, setActiveThreadMessageId] = useState<string | null>(null);
  const [liveThreadReplies, setLiveThreadReplies] = useState<ThreadReplyItem[]>([]);
  const [loadedRepliesForKey, setLoadedRepliesForKey] = useState<string>('');

  // Drawers, modals, search, and AI summaries
  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [channelDigest, setChannelDigest] = useState<SummaryDigest | null>(null);
  const [summarizingChannel, setSummarizingChannel] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [modalKind, setModalKind] = useState<WorkspaceModalKind>(null);

  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const loadingWorkspaces =
    mode === 'live' && Boolean(firebaseUid) && loadedWorkspacesForUid !== firebaseUid;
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

  const contextMessages = useMemo(
    () =>
      messages.map((m) => ({
        authorName: m.authorName,
        text: m.text,
        timestamp: formatShortTime(m.createdAtMs),
      })),
    [messages],
  );

  // Load workspaces for authenticated users
  useEffect(() => {
    if (mode !== 'live' || !firebaseUid) return;
    let cancelled = false;

    fetchUserWorkspaces(firebaseUid)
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
        setLoadedWorkspacesForUid(firebaseUid);
      })
      .catch((err) => {
        if (!cancelled) {
          setActionError(err instanceof Error ? err.message : 'Unable to load workspaces.');
          setLoadedWorkspacesForUid(firebaseUid);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode, firebaseUid]);

  // Load channels when active workspace changes
  useEffect(() => {
    if (mode !== 'live' || !firebaseUid || !activeWorkspaceId) {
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
  }, [mode, firebaseUid, activeWorkspaceId]);

  // Subscribe to real-time channel messages
  useEffect(() => {
    if (mode !== 'live' || !firebaseUid || !activeWorkspaceId || !activeChannelId) {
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
  }, [mode, firebaseUid, activeWorkspaceId, activeChannelId]);

  // Subscribe to real-time thread replies
  useEffect(() => {
    if (
      mode !== 'live' ||
      !firebaseUid ||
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
  }, [mode, firebaseUid, activeWorkspaceId, activeChannelId, activeThreadMessageId]);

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
  };

  const copyInvite = async () => {
    if (!activeWorkspace?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(activeWorkspace.inviteCode);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // Clipboard write unavailable in restricted iframes
    }
  };

  const createNewWorkspace = async (name: string) => {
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
      description: 'Team announcements and daily check-ins.',
      createdBy: activeUser.uid,
    };
    setWorkspaces((prev) => [...prev, created]);
    setDemoChannelsMap((prev) => ({ ...prev, [id]: [defaultChannel] }));
    setDemoMessagesMap((prev) => ({ ...prev, [`${id}:general`]: [] }));
    setChannels([defaultChannel]);
    setActiveChannelId('general');
    setActiveWorkspaceId(id);
  };

  const joinExistingWorkspace = async (inviteCode: string) => {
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

  const createNewChannel = async (name: string, description: string) => {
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

  const sendMessage = async (text: string) => {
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

  const toggleReaction = async (message: ChatMessage, reactionKey: ReactionKey) => {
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

  const togglePin = async (message: ChatMessage) => {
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

  const editMessage = async (message: ChatMessage, nextText: string) => {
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

  const deleteMessage = async (message: ChatMessage) => {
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

  const sendReply = async (text: string) => {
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

  const summarizeChannel = async () => {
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

  const openThread = (messageId: string) => {
    setShowPinnedDrawer(false);
    setActiveThreadMessageId(messageId);
  };

  const closeThread = () => {
    setActiveThreadMessageId(null);
  };

  const togglePinnedDrawer = () => {
    setActiveThreadMessageId(null);
    setShowPinnedDrawer((prev) => !prev);
  };

  const closePinnedDrawer = () => {
    setShowPinnedDrawer(false);
  };

  return {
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
    dismissActionError: () => setActionError(null),
    dismissSummaryError: () => setSummaryError(null),
    dismissDigest: () => setChannelDigest(null),
  };
}
