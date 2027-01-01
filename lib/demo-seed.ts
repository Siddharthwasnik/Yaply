import type {
  ChannelItem,
  ChatMessage,
  ThreadReplyItem,
  WorkspaceSummary,
} from './chat-logic';

export const DEMO_USER = {
  uid: 'demo-user-elena',
  displayName: 'Elena Rostova',
  photoURL: '',
};

export const DEMO_WORKSPACES: WorkspaceSummary[] = [
  {
    id: 'studio-core',
    name: 'Studio Core',
    inviteCode: 'YPL-4829',
    role: 'owner',
  },
  {
    id: 'campus-capstone',
    name: 'Campus Capstone',
    inviteCode: 'YPL-9042',
    role: 'owner',
  },
];

export const DEMO_CHANNELS: Record<string, ChannelItem[]> = {
  'studio-core': [
    {
      id: 'general',
      workspaceId: 'studio-core',
      name: 'general',
      description: 'Weekly editorial priorities, release notes, and cross-team sync.',
      createdBy: 'u-maya',
    },
    {
      id: 'product-launch',
      workspaceId: 'studio-core',
      name: 'product-launch',
      description: 'Milestone tracking for the v2.4 workspace release.',
      createdBy: 'u-julian',
    },
    {
      id: 'design-critique',
      workspaceId: 'studio-core',
      name: 'design-critique',
      description: 'Typography, spacing audits, and component feedback.',
      createdBy: 'demo-user-elena',
    },
  ],
  'campus-capstone': [
    {
      id: 'architecture',
      workspaceId: 'campus-capstone',
      name: 'architecture',
      description: 'Real-time Firestore sync, security rules, and Gemini API routes.',
      createdBy: 'demo-user-elena',
    },
    {
      id: 'demo-prep',
      workspaceId: 'campus-capstone',
      name: 'demo-prep',
      description: 'Slide flow, live walkthrough timing, and faculty Q&A notes.',
      createdBy: 'u-maya',
    },
  ],
};

const baseTime = Date.UTC(2026, 11, 31, 9, 15);

export const DEMO_MESSAGES: Record<string, ChatMessage[]> = {
  'studio-core:general': [
    {
      id: 'm-gen-1',
      workspaceId: 'studio-core',
      channelId: 'general',
      authorId: 'u-maya',
      authorName: 'Maya Lin',
      authorPhoto: '',
      text: 'Morning team — **Q1 launch readiness review** is locked for Thursday at 10:00 AM. Please add blockers to `#product-launch` before EOD.',
      replyCount: 2,
      isPinned: true,
      reactions: { thumbsUp: ['u-julian', 'demo-user-elena'], check: ['u-julian'] },
      createdAtMs: baseTime,
      updatedAtMs: baseTime,
    },
    {
      id: 'm-gen-2',
      workspaceId: 'studio-core',
      channelId: 'general',
      authorId: 'u-julian',
      authorName: 'Julian Vance',
      authorPhoto: '',
      text: 'Confirmed. Also updated the onboarding copy in `app/welcome` so invite codes appear right after workspace creation.',
      replyCount: 0,
      isPinned: false,
      reactions: { eyes: ['u-maya'] },
      createdAtMs: baseTime + 8 * 60000,
      updatedAtMs: baseTime + 8 * 60000,
    },
    {
      id: 'm-gen-3',
      workspaceId: 'studio-core',
      channelId: 'general',
      authorId: 'u-soren',
      authorName: 'Soren Park',
      authorPhoto: '',
      text: 'Should we keep thread summaries manual on click or trigger automatically when unread replies exceed 15?',
      replyCount: 0,
      isPinned: false,
      reactions: { idea: ['u-maya', 'demo-user-elena'] },
      createdAtMs: baseTime + 19 * 60000,
      updatedAtMs: baseTime + 19 * 60000,
    },
  ],
  'studio-core:product-launch': [
    {
      id: 'm-pl-1',
      workspaceId: 'studio-core',
      channelId: 'product-launch',
      authorId: 'u-julian',
      authorName: 'Julian Vance',
      authorPhoto: '',
      text: 'Latency audit finished: median message sync settled at 42ms across three regions. Only open question is whether we cap channel exports at 500 messages.',
      replyCount: 1,
      isPinned: true,
      reactions: { check: ['u-maya'] },
      createdAtMs: baseTime + 25 * 60000,
      updatedAtMs: baseTime + 25 * 60000,
    },
  ],
  'studio-core:design-critique': [
    {
      id: 'm-dc-1',
      workspaceId: 'studio-core',
      channelId: 'design-critique',
      authorId: 'demo-user-elena',
      authorName: 'Elena Rostova',
      authorPhoto: '',
      text: 'Replaced pill tags on message timestamps with unboxed `JetBrains Mono` tabular numerals. Much calmer reading rhythm.',
      replyCount: 0,
      isPinned: false,
      reactions: { thumbsUp: ['u-maya', 'u-soren'] },
      createdAtMs: baseTime + 35 * 60000,
      updatedAtMs: baseTime + 35 * 60000,
    },
  ],
  'campus-capstone:architecture': [
    {
      id: 'm-cap-1',
      workspaceId: 'campus-capstone',
      channelId: 'architecture',
      authorId: 'demo-user-elena',
      authorName: 'Elena Rostova',
      authorPhoto: '',
      text: 'Workspace isolation is enforced in `firestore.rules` using membership documents, while Gemini AI summaries run strictly server-side inside `/api/ai/*`.',
      replyCount: 1,
      isPinned: true,
      reactions: { check: ['u-maya'], idea: ['u-soren'] },
      createdAtMs: baseTime + 40 * 60000,
      updatedAtMs: baseTime + 40 * 60000,
    },
  ],
  'campus-capstone:demo-prep': [
    {
      id: 'm-dp-1',
      workspaceId: 'campus-capstone',
      channelId: 'demo-prep',
      authorId: 'u-maya',
      authorName: 'Maya Lin',
      authorPhoto: '',
      text: 'For the live demo: **1)** show workspace switching & invite codes, **2)** open a slide-over thread, **3)** trigger an AI channel digest.',
      replyCount: 0,
      isPinned: true,
      reactions: { thumbsUp: ['demo-user-elena', 'u-julian'] },
      createdAtMs: baseTime + 48 * 60000,
      updatedAtMs: baseTime + 48 * 60000,
    },
  ],
};

export const DEMO_REPLIES: Record<string, ThreadReplyItem[]> = {
  'm-gen-1': [
    {
      id: 'r-gen-1',
      workspaceId: 'studio-core',
      channelId: 'general',
      messageId: 'm-gen-1',
      authorId: 'u-julian',
      authorName: 'Julian Vance',
      authorPhoto: '',
      text: 'I will bring the Firestore quota benchmarks and error boundary test notes.',
      createdAtMs: baseTime + 3 * 60000,
      updatedAtMs: baseTime + 3 * 60000,
    },
    {
      id: 'r-gen-2',
      workspaceId: 'studio-core',
      channelId: 'general',
      messageId: 'm-gen-1',
      authorId: 'u-soren',
      authorName: 'Soren Park',
      authorPhoto: '',
      text: 'Same — I can demo the mobile thread drawer reflow at 390px.',
      createdAtMs: baseTime + 6 * 60000,
      updatedAtMs: baseTime + 6 * 60000,
    },
  ],
  'm-pl-1': [
    {
      id: 'r-pl-1',
      workspaceId: 'studio-core',
      channelId: 'product-launch',
      messageId: 'm-pl-1',
      authorId: 'u-maya',
      authorName: 'Maya Lin',
      authorPhoto: '',
      text: '500 messages per export is plenty for v2.4. Let us ship that and revisit pagination in v2.5.',
      createdAtMs: baseTime + 29 * 60000,
      updatedAtMs: baseTime + 29 * 60000,
    },
  ],
  'm-cap-1': [
    {
      id: 'r-cap-1',
      workspaceId: 'campus-capstone',
      channelId: 'architecture',
      messageId: 'm-cap-1',
      authorId: 'u-julian',
      authorName: 'Julian Vance',
      authorPhoto: '',
      text: 'Plus pure state, validation, and auth error helpers are unit-tested cleanly via `node:test`.',
      createdAtMs: baseTime + 44 * 60000,
      updatedAtMs: baseTime + 44 * 60000,
    },
  ],
};
