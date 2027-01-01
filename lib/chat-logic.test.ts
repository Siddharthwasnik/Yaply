import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterMessagesByQuery,
  getPinnedMessages,
  toggleReactionForUser,
  formatShortTime,
  formatDayLabel,
  getInitials,
  parseInlineSegments,
  type ChatMessage,
} from './chat-logic';
import {
  validateWorkspaceName,
  validateChannelInput,
  validateInviteCode,
  validateMessageText,
  normalizeChannelSlug,
} from './validation';
import { formatFirebaseAuthError } from './firebase-auth-error';

const sampleMessages: ChatMessage[] = [
  {
    id: 'm1',
    workspaceId: 'ws1',
    channelId: 'general',
    authorId: 'u1',
    authorName: 'Maya Lin',
    authorPhoto: '',
    text: 'Finalized the **Q3 roadmap** draft in `docs/q3-plan`.',
    replyCount: 2,
    isPinned: true,
    reactions: { thumbsUp: ['u2'] },
    createdAtMs: Date.UTC(2026, 4, 10, 9, 30),
    updatedAtMs: Date.UTC(2026, 4, 10, 9, 30),
  },
  {
    id: 'm2',
    workspaceId: 'ws1',
    channelId: 'general',
    authorId: 'u2',
    authorName: 'Julian Vance',
    authorPhoto: '',
    text: 'Looks clean! Let us review API latency before release.',
    replyCount: 0,
    isPinned: false,
    reactions: {},
    createdAtMs: Date.UTC(2026, 4, 10, 9, 45),
    updatedAtMs: Date.UTC(2026, 4, 10, 9, 45),
  },
];

test('filterMessagesByQuery matches message text and author name case-insensitively', () => {
  assert.equal(filterMessagesByQuery(sampleMessages, '').length, 2);
  assert.equal(filterMessagesByQuery(sampleMessages, 'roadmap').length, 1);
  assert.equal(filterMessagesByQuery(sampleMessages, 'julian').length, 1);
  assert.equal(filterMessagesByQuery(sampleMessages, 'nonexistent').length, 0);
});

test('getPinnedMessages returns only pinned messages', () => {
  const pinned = getPinnedMessages(sampleMessages);
  assert.equal(pinned.length, 1);
  assert.equal(pinned[0].id, 'm1');
});

test('toggleReactionForUser adds and removes user id immutably', () => {
  const added = toggleReactionForUser(sampleMessages[0].reactions, 'check', 'u1');
  assert.deepEqual(added.check, ['u1']);
  assert.deepEqual(added.thumbsUp, ['u2']);

  const removed = toggleReactionForUser(added, 'thumbsUp', 'u2');
  assert.equal(removed.thumbsUp, undefined);
  assert.deepEqual(removed.check, ['u1']);
});

test('parseInlineSegments separates bold and inline code tokens', () => {
  const segments = parseInlineSegments('Check **Q3 roadmap** in `docs/q3-plan`.');
  assert.deepEqual(segments, [
    { type: 'text', value: 'Check ' },
    { type: 'bold', value: 'Q3 roadmap' },
    { type: 'text', value: ' in ' },
    { type: 'code', value: 'docs/q3-plan' },
    { type: 'text', value: '.' },
  ]);
});

test('validation helpers enforce blueprint constraints', () => {
  assert.equal(validateWorkspaceName('A').ok, false);
  assert.equal(validateWorkspaceName('Studio Core').ok, true);

  assert.equal(normalizeChannelSlug('  Product Launch! '), 'product-launch');
  assert.equal(validateChannelInput('a', '').ok, false);
  assert.equal(validateChannelInput('Design Critique', 'Weekly reviews').ok, true);

  assert.equal(validateInviteCode('ab').ok, false);
  assert.equal(validateInviteCode('dsp-8492').value, 'DSP-8492');

  assert.equal(validateMessageText('   ').ok, false);
  assert.equal(validateMessageText('Ready to ship').ok, true);
});

test('formatting helpers return deterministic outputs', () => {
  assert.equal(getInitials('Maya Lin'), 'ML');
  assert.equal(getInitials('Solo'), 'SO');
  assert.equal(formatShortTime(0), '--:--');
  const now = new Date(2026, 4, 10, 12, 0).getTime();
  const todayMsg = new Date(2026, 4, 10, 9, 0).getTime();
  const yesterdayMsg = new Date(2026, 4, 9, 18, 0).getTime();
  assert.equal(formatDayLabel(todayMsg, now), 'Today');
  assert.equal(formatDayLabel(yesterdayMsg, now), 'Yesterday');
});

test('formatFirebaseAuthError gives actionable guidance for auth/unauthorized-domain', () => {
  const externalErr = formatFirebaseAuthError(
    { code: 'auth/unauthorized-domain', message: 'Firebase: Error (auth/unauthorized-domain).' },
    'chat-app-fb0bc',
    { hostname: 'yaply.vercel.app' },
  );
  assert.equal(externalErr.code, 'auth/unauthorized-domain');
  assert.equal(externalErr.unauthorizedHost, 'yaply.vercel.app');
  assert.equal(
    externalErr.firebaseSettingsUrl,
    'https://console.firebase.google.com/project/chat-app-fb0bc/authentication/settings',
  );
  assert.match(externalErr.message, /yaply\.vercel\.app/);

  const loopbackErr = formatFirebaseAuthError(
    new Error('Firebase: Error (auth/unauthorized-domain).'),
    'chat-app-fb0bc',
    { hostname: '127.0.0.1', port: '3000', protocol: 'http:', pathname: '/', search: '?autostart=1' },
  );
  assert.equal(loopbackErr.localLoopbackFixUrl, 'http://localhost:3000/?autostart=1');

  const popupErr = formatFirebaseAuthError({ code: 'auth/popup-blocked' }, 'chat-app-fb0bc');
  assert.match(popupErr.message, /popup/i);
});
