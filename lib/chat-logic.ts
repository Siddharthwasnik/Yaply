import { REACTION_KEYS, ReactionKey, VALIDATION_LIMITS } from './validation';

export type ReactionsMap = Partial<Record<ReactionKey, string[]>>;

export interface WorkspaceSummary {
  id: string;
  name: string;
  inviteCode: string;
  role: 'owner' | 'member';
}

export interface ChannelItem {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  createdBy: string;
}

export interface ChatMessage {
  id: string;
  workspaceId: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  text: string;
  replyCount: number;
  isPinned: boolean;
  reactions: ReactionsMap;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ThreadReplyItem {
  id: string;
  workspaceId: string;
  channelId: string;
  messageId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  text: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SummaryDigest {
  overview: string;
  keyDecisions: string[];
  actionItems: string[];
  openQuestions: string[];
}

export interface ReplySuggestion {
  label: string;
  text: string;
}

export type ReplyTone = 'concise' | 'clarifying' | 'action';

export function filterMessagesByQuery(messages: ChatMessage[], rawQuery: string): ChatMessage[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return messages;
  return messages.filter(
    (msg) =>
      msg.text.toLowerCase().includes(q) ||
      msg.authorName.toLowerCase().includes(q),
  );
}

export function getPinnedMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.filter((msg) => msg.isPinned);
}

export function toggleReactionForUser(
  reactions: ReactionsMap | undefined,
  key: ReactionKey,
  userId: string,
): ReactionsMap {
  const next: ReactionsMap = {};
  for (const k of REACTION_KEYS) {
    const existing = reactions?.[k];
    if (Array.isArray(existing) && existing.length > 0) {
      next[k] = [...existing];
    }
  }
  const currentList = next[key] ?? [];
  const hasUser = currentList.includes(userId);
  if (hasUser) {
    const filtered = currentList.filter((id) => id !== userId);
    if (filtered.length > 0) {
      next[key] = filtered;
    } else {
      delete next[key];
    }
  } else if (currentList.length < VALIDATION_LIMITS.REACTION_USERS_MAX) {
    next[key] = [...currentList, userId];
  }
  return next;
}

export function formatShortTime(timestampMs: number): string {
  if (!Number.isFinite(timestampMs) || timestampMs <= 0) return '--:--';
  const date = new Date(timestampMs);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDayLabel(timestampMs: number, nowMs = Date.now()): string {
  if (!Number.isFinite(timestampMs) || timestampMs <= 0) return 'Today';
  const date = new Date(timestampMs);
  const now = new Date(nowMs);
  const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diffDays = Math.round((todayDay - dateDay) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface TextSegment {
  type: 'text' | 'code' | 'bold';
  value: string;
}

export function parseInlineSegments(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const regex = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ type: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ type: 'bold', value: token.slice(2, -2) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }
  if (segments.length === 0) {
    segments.push({ type: 'text', value: text });
  }
  return segments;
}
