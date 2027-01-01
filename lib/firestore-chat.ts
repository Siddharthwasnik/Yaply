'use client';

import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  type ChannelItem,
  type ChatMessage,
  type ReactionsMap,
  type ThreadReplyItem,
  type WorkspaceSummary,
} from './chat-logic';
import {
  generateInviteCode,
  generateSlugId,
  VALIDATION_LIMITS,
  validateChannelInput,
  validateInviteCode,
  validateMessageText,
  validateWorkspaceName,
} from './validation';

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === 'object' && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return Date.now();
}

export async function syncUserProfile(user: User): Promise<void> {
  const uid = user.uid;
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Teammate')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const photoURL = (user.photoURL || '').slice(0, VALIDATION_LIMITS.PHOTO_URL_MAX);
  const email = (user.email || '').trim().slice(0, 254);

  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'users', uid),
      {
        uid,
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    if (email.length >= 3) {
      batch.set(
        doc(db, 'users', uid, 'private', 'info'),
        {
          uid,
          email,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function fetchUserWorkspaces(uid: string): Promise<WorkspaceSummary[]> {
  const path = `users/${uid}/memberships`;
  try {
    const q = query(collection(db, path), orderBy('joinedAt', 'asc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.workspaceId || d.id),
        name: String(data.workspaceName || 'Workspace'),
        inviteCode: String(data.inviteCode || ''),
        role: data.role === 'owner' ? 'owner' : 'member',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWorkspace(
  user: User,
  rawName: string,
): Promise<WorkspaceSummary> {
  const validated = validateWorkspaceName(rawName);
  if (!validated.ok || !validated.value) {
    throw new Error(validated.error || 'Invalid workspace name.');
  }

  const workspaceName = validated.value;
  const workspaceId = generateSlugId(workspaceName);
  const inviteCode = generateInviteCode('YPL');
  const uid = user.uid;
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Teammate')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const photoURL = (user.photoURL || '').slice(0, VALIDATION_LIMITS.PHOTO_URL_MAX);

  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(doc(db, 'workspaces', workspaceId), {
      name: workspaceName,
      inviteCode,
      ownerId: uid,
      createdAt: now,
      updatedAt: now,
    });

    batch.set(doc(db, 'inviteCodes', inviteCode), {
      workspaceId,
      workspaceName,
      ownerId: uid,
      createdAt: now,
    });

    batch.set(doc(db, 'workspaces', workspaceId, 'members', uid), {
      uid,
      displayName,
      photoURL,
      role: 'owner',
      inviteCode,
      joinedAt: now,
    });

    batch.set(doc(db, 'users', uid, 'memberships', workspaceId), {
      workspaceId,
      workspaceName,
      inviteCode,
      role: 'owner',
      joinedAt: now,
    });

    batch.set(doc(db, 'workspaces', workspaceId, 'channels', 'general'), {
      workspaceId,
      name: 'general',
      description: 'Company-wide announcements, updates, and daily check-ins.',
      createdBy: uid,
      createdAt: now,
      updatedAt: now,
    });

    await batch.commit();
    return {
      id: workspaceId,
      name: workspaceName,
      inviteCode,
      role: 'owner',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `workspaces/${workspaceId}`);
  }
}

export async function joinWorkspaceByInvite(
  user: User,
  rawCode: string,
): Promise<WorkspaceSummary> {
  const validated = validateInviteCode(rawCode);
  if (!validated.ok || !validated.value) {
    throw new Error(validated.error || 'Invalid invite code.');
  }
  const inviteCode = validated.value;
  const uid = user.uid;
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Teammate')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const photoURL = (user.photoURL || '').slice(0, VALIDATION_LIMITS.PHOTO_URL_MAX);

  let inviteSnap;
  try {
    inviteSnap = await getDoc(doc(db, 'inviteCodes', inviteCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `inviteCodes/${inviteCode}`);
  }

  if (!inviteSnap.exists()) {
    throw new Error('No workspace matched that invite code. Check the characters and try again.');
  }

  const inviteData = inviteSnap.data();
  const workspaceId = String(inviteData.workspaceId);
  const workspaceName = String(inviteData.workspaceName || 'Workspace');

  try {
    const existingMember = await getDoc(doc(db, 'users', uid, 'memberships', workspaceId));
    if (existingMember.exists()) {
      const m = existingMember.data();
      return {
        id: workspaceId,
        name: String(m.workspaceName || workspaceName),
        inviteCode: String(m.inviteCode || inviteCode),
        role: m.role === 'owner' ? 'owner' : 'member',
      };
    }

    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(doc(db, 'workspaces', workspaceId, 'members', uid), {
      uid,
      displayName,
      photoURL,
      role: 'member',
      inviteCode,
      joinedAt: now,
    });

    batch.set(doc(db, 'users', uid, 'memberships', workspaceId), {
      workspaceId,
      workspaceName,
      inviteCode,
      role: 'member',
      joinedAt: now,
    });

    await batch.commit();
    return {
      id: workspaceId,
      name: workspaceName,
      inviteCode,
      role: 'member',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `workspaces/${workspaceId}/members/${uid}`);
  }
}

export async function fetchWorkspaceChannels(workspaceId: string): Promise<ChannelItem[]> {
  const path = `workspaces/${workspaceId}/channels`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        workspaceId: String(data.workspaceId || workspaceId),
        name: String(data.name || d.id),
        description: String(data.description || ''),
        createdBy: String(data.createdBy || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createWorkspaceChannel(
  user: User,
  workspaceId: string,
  rawName: string,
  rawDescription: string,
): Promise<ChannelItem> {
  const validated = validateChannelInput(rawName, rawDescription);
  if (!validated.ok || !validated.value) {
    throw new Error(validated.error || 'Invalid channel input.');
  }
  const { name, description } = validated.value;
  const channelId = `${name}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `workspaces/${workspaceId}/channels/${channelId}`;

  try {
    const now = serverTimestamp();
    await setDoc(doc(db, 'workspaces', workspaceId, 'channels', channelId), {
      workspaceId,
      name,
      description,
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    });
    return {
      id: channelId,
      workspaceId,
      name,
      description,
      createdBy: user.uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeChannelMessages(
  workspaceId: string,
  channelId: string,
  onMessages: (messages: ChatMessage[]) => void,
): Unsubscribe {
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const list: ChatMessage[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          workspaceId: String(data.workspaceId || workspaceId),
          channelId: String(data.channelId || channelId),
          authorId: String(data.authorId || ''),
          authorName: String(data.authorName || 'Teammate'),
          authorPhoto: String(data.authorPhoto || ''),
          text: String(data.text || ''),
          replyCount: typeof data.replyCount === 'number' ? data.replyCount : 0,
          isPinned: Boolean(data.isPinned),
          reactions: (data.reactions as ReactionsMap) || {},
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onMessages(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function sendChannelMessage(
  user: User,
  workspaceId: string,
  channelId: string,
  rawText: string,
): Promise<void> {
  const validated = validateMessageText(rawText, false);
  if (!validated.ok || !validated.value) {
    throw new Error(validated.error || 'Message is invalid.');
  }

  const messageId = generateSlugId('msg');
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}`;
  const authorName = (user.displayName || user.email?.split('@')[0] || 'Teammate')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const authorPhoto = (user.photoURL || '').slice(0, VALIDATION_LIMITS.PHOTO_URL_MAX);

  try {
    const now = serverTimestamp();
    await setDoc(doc(db, 'workspaces', workspaceId, 'channels', channelId, 'messages', messageId), {
      workspaceId,
      channelId,
      authorId: user.uid,
      authorName,
      authorPhoto,
      text: validated.value,
      replyCount: 0,
      isPinned: false,
      reactions: {},
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMessageText(
  workspaceId: string,
  channelId: string,
  messageId: string,
  rawText: string,
): Promise<void> {
  const validated = validateMessageText(rawText, false);
  if (!validated.ok || !validated.value) {
    throw new Error(validated.error || 'Message is invalid.');
  }
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}`;
  try {
    await updateDoc(doc(db, path), {
      text: validated.value,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleMessagePin(
  workspaceId: string,
  channelId: string,
  messageId: string,
  nextPinned: boolean,
): Promise<void> {
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}`;
  try {
    await updateDoc(doc(db, path), {
      isPinned: nextPinned,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMessageReactions(
  workspaceId: string,
  channelId: string,
  messageId: string,
  nextReactions: ReactionsMap,
): Promise<void> {
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}`;
  try {
    await updateDoc(doc(db, path), {
      reactions: nextReactions,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeChannelMessage(
  workspaceId: string,
  channelId: string,
  messageId: string,
): Promise<void> {
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeThreadReplies(
  workspaceId: string,
  channelId: string,
  messageId: string,
  onReplies: (replies: ThreadReplyItem[]) => void,
): Unsubscribe {
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}/replies`;
  const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const list: ThreadReplyItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          workspaceId: String(data.workspaceId || workspaceId),
          channelId: String(data.channelId || channelId),
          messageId: String(data.messageId || messageId),
          authorId: String(data.authorId || ''),
          authorName: String(data.authorName || 'Teammate'),
          authorPhoto: String(data.authorPhoto || ''),
          text: String(data.text || ''),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onReplies(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function sendThreadReply(
  user: User,
  workspaceId: string,
  channelId: string,
  messageId: string,
  rawText: string,
): Promise<void> {
  const validated = validateMessageText(rawText, true);
  if (!validated.ok || !validated.value) {
    throw new Error(validated.error || 'Reply is invalid.');
  }

  const replyId = generateSlugId('rep');
  const path = `workspaces/${workspaceId}/channels/${channelId}/messages/${messageId}/replies/${replyId}`;
  const authorName = (user.displayName || user.email?.split('@')[0] || 'Teammate')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  const authorPhoto = (user.photoURL || '').slice(0, VALIDATION_LIMITS.PHOTO_URL_MAX);

  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.set(doc(db, path), {
      workspaceId,
      channelId,
      messageId,
      authorId: user.uid,
      authorName,
      authorPhoto,
      text: validated.value,
      createdAt: now,
      updatedAt: now,
    });

    batch.update(
      doc(db, 'workspaces', workspaceId, 'channels', channelId, 'messages', messageId),
      {
        replyCount: increment(1),
        updatedAt: now,
      },
    );

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
