import type {
  ChannelItem,
  ChatMessage,
  ThreadReplyItem,
  WorkspaceSummary,
} from './chat-logic';

export const DEMO_USER = {
  uid: 'demo-user-siddharth',
  displayName: 'Siddharth Wasnik',
  photoURL: '',
};

export const DEMO_WORKSPACES: WorkspaceSummary[] = [
  {
    id: 'capstone-group-04',
    name: 'Capstone Group 04',
    inviteCode: 'YPL-4829',
    role: 'owner',
  },
  {
    id: 'cs-study-club',
    name: 'CS Study Club',
    inviteCode: 'YPL-9042',
    role: 'owner',
  },
];

export const DEMO_CHANNELS: Record<string, ChannelItem[]> = {
  'capstone-group-04': [
    {
      id: 'general',
      workspaceId: 'capstone-group-04',
      name: 'general',
      description: 'Weekly sprint goals, standup notes, and team blockers.',
      createdBy: 'u-riya',
    },
    {
      id: 'backend-api',
      workspaceId: 'capstone-group-04',
      name: 'backend-api',
      description: 'Firestore security rules, schema validation, and API routes.',
      createdBy: 'u-aarav',
    },
    {
      id: 'presentation',
      workspaceId: 'capstone-group-04',
      name: 'presentation',
      description: 'Project report, live demo flow, and faculty Q&A notes.',
      createdBy: 'demo-user-siddharth',
    },
  ],
  'cs-study-club': [
    {
      id: 'announcements',
      workspaceId: 'cs-study-club',
      name: 'announcements',
      description: 'Lab schedules, coding sessions, and study material.',
      createdBy: 'u-riya',
    },
    {
      id: 'dsa-prep',
      workspaceId: 'cs-study-club',
      name: 'dsa-prep',
      description: 'Graph algorithms, dynamic programming, and peer code review.',
      createdBy: 'u-kabir',
    },
  ],
};

const baseTime = Date.UTC(2027, 0, 1, 9, 15);

export const DEMO_MESSAGES: Record<string, ChatMessage[]> = {
  'capstone-group-04:general': [
    {
      id: 'm-gen-1',
      workspaceId: 'capstone-group-04',
      channelId: 'general',
      authorId: 'u-riya',
      authorName: 'Riya Nair',
      authorPhoto: '',
      text: 'Morning everyone — **sprint check-in** is at 10:30 AM today. Drop any API or UI blockers in `#backend-api` before then.',
      replyCount: 2,
      isPinned: true,
      reactions: { thumbsUp: ['u-aarav', 'demo-user-siddharth'], check: ['u-aarav'] },
      createdAtMs: baseTime,
      updatedAtMs: baseTime,
    },
    {
      id: 'm-gen-2',
      workspaceId: 'capstone-group-04',
      channelId: 'general',
      authorId: 'u-aarav',
      authorName: 'Aarav Mehta',
      authorPhoto: '',
      text: 'Pushed the invite code copy button fix so new members see their room code right after creating a workspace.',
      replyCount: 0,
      isPinned: false,
      reactions: { eyes: ['u-riya'] },
      createdAtMs: baseTime + 8 * 60000,
      updatedAtMs: baseTime + 8 * 60000,
    },
    {
      id: 'm-gen-3',
      workspaceId: 'capstone-group-04',
      channelId: 'general',
      authorId: 'u-kabir',
      authorName: 'Kabir Sharma',
      authorPhoto: '',
      text: 'Should channel summaries stay manual on click, or prompt when unread messages pass 15?',
      replyCount: 0,
      isPinned: false,
      reactions: { idea: ['u-riya', 'demo-user-siddharth'] },
      createdAtMs: baseTime + 19 * 60000,
      updatedAtMs: baseTime + 19 * 60000,
    },
  ],
  'capstone-group-04:backend-api': [
    {
      id: 'm-api-1',
      workspaceId: 'capstone-group-04',
      channelId: 'backend-api',
      authorId: 'u-aarav',
      authorName: 'Aarav Mehta',
      authorPhoto: '',
      text: 'Tested `/api/ai/summarize` with a 35-message context window—responses averaged 1.1s and `GEMINI_API_KEY` stays strictly server-side.',
      replyCount: 1,
      isPinned: true,
      reactions: { check: ['u-riya'] },
      createdAtMs: baseTime + 25 * 60000,
      updatedAtMs: baseTime + 25 * 60000,
    },
  ],
  'capstone-group-04:presentation': [
    {
      id: 'm-pres-1',
      workspaceId: 'capstone-group-04',
      channelId: 'presentation',
      authorId: 'demo-user-siddharth',
      authorName: 'Siddharth Wasnik',
      authorPhoto: '',
      text: 'For the walkthrough: **1)** create or join a workspace by invite code, **2)** reply inside a thread drawer, **3)** generate a channel summary.',
      replyCount: 0,
      isPinned: true,
      reactions: { thumbsUp: ['u-riya', 'u-kabir'] },
      createdAtMs: baseTime + 35 * 60000,
      updatedAtMs: baseTime + 35 * 60000,
    },
  ],
  'cs-study-club:announcements': [
    {
      id: 'm-cs-1',
      workspaceId: 'cs-study-club',
      channelId: 'announcements',
      authorId: 'u-riya',
      authorName: 'Riya Nair',
      authorPhoto: '',
      text: 'Friday lab review covers **Firebase security rules** and real-time snapshot listeners in Room 304.',
      replyCount: 0,
      isPinned: true,
      reactions: { check: ['u-kabir'], thumbsUp: ['demo-user-siddharth'] },
      createdAtMs: baseTime + 40 * 60000,
      updatedAtMs: baseTime + 40 * 60000,
    },
  ],
  'cs-study-club:dsa-prep': [
    {
      id: 'm-dsa-1',
      workspaceId: 'cs-study-club',
      channelId: 'dsa-prep',
      authorId: 'u-kabir',
      authorName: 'Kabir Sharma',
      authorPhoto: '',
      text: 'Uploaded the BFS and Dijkstra shortest-path practice sheet. Reply in this thread if you want to compare time complexity notes.',
      replyCount: 1,
      isPinned: true,
      reactions: { thumbsUp: ['demo-user-siddharth', 'u-aarav'] },
      createdAtMs: baseTime + 48 * 60000,
      updatedAtMs: baseTime + 48 * 60000,
    },
  ],
};

export const DEMO_REPLIES: Record<string, ThreadReplyItem[]> = {
  'm-gen-1': [
    {
      id: 'r-gen-1',
      workspaceId: 'capstone-group-04',
      channelId: 'general',
      messageId: 'm-gen-1',
      authorId: 'u-aarav',
      authorName: 'Aarav Mehta',
      authorPhoto: '',
      text: 'I verified the Firestore membership rules for workspace invite codes this morning.',
      createdAtMs: baseTime + 3 * 60000,
      updatedAtMs: baseTime + 3 * 60000,
    },
    {
      id: 'r-gen-2',
      workspaceId: 'capstone-group-04',
      channelId: 'general',
      messageId: 'm-gen-1',
      authorId: 'u-kabir',
      authorName: 'Kabir Sharma',
      authorPhoto: '',
      text: 'I will run through keyboard Escape handling on the drawers right after class.',
      createdAtMs: baseTime + 6 * 60000,
      updatedAtMs: baseTime + 6 * 60000,
    },
  ],
  'm-api-1': [
    {
      id: 'r-api-1',
      workspaceId: 'capstone-group-04',
      channelId: 'backend-api',
      messageId: 'm-api-1',
      authorId: 'u-riya',
      authorName: 'Riya Nair',
      authorPhoto: '',
      text: 'Keeping the 35-message cap keeps token usage predictable. Let us stick with that for now.',
      createdAtMs: baseTime + 29 * 60000,
      updatedAtMs: baseTime + 29 * 60000,
    },
  ],
  'm-dsa-1': [
    {
      id: 'r-dsa-1',
      workspaceId: 'cs-study-club',
      channelId: 'dsa-prep',
      messageId: 'm-dsa-1',
      authorId: 'u-aarav',
      authorName: 'Aarav Mehta',
      authorPhoto: '',
      text: 'Added an iterative topological sort example at the bottom of the sheet.',
      createdAtMs: baseTime + 52 * 60000,
      updatedAtMs: baseTime + 52 * 60000,
    },
  ],
};
