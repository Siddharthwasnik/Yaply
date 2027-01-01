// Shared validation constants synced verbatim with firebase-blueprint.json and firestore.rules

export const VALIDATION_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  INVITE_CODE_MIN: 6,
  INVITE_CODE_MAX: 16,
  INVITE_CODE_PATTERN: /^[A-Z0-9\-]+$/,
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 80,
  PHOTO_URL_MAX: 500,
  WORKSPACE_NAME_MIN: 2,
  WORKSPACE_NAME_MAX: 60,
  CHANNEL_NAME_MIN: 2,
  CHANNEL_NAME_MAX: 40,
  CHANNEL_NAME_PATTERN: /^[a-z0-9\-]+$/,
  CHANNEL_DESC_MAX: 200,
  MESSAGE_TEXT_MIN: 1,
  MESSAGE_TEXT_MAX: 4000,
  REPLY_TEXT_MIN: 1,
  REPLY_TEXT_MAX: 2000,
  REACTION_USERS_MAX: 50,
} as const;

export const REACTION_KEYS = ['thumbsUp', 'check', 'eyes', 'idea'] as const;
export type ReactionKey = (typeof REACTION_KEYS)[number];

export interface ValidationResult<T = string> {
  ok: boolean;
  value?: T;
  error?: string;
}

export function validateWorkspaceName(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (trimmed.length < VALIDATION_LIMITS.WORKSPACE_NAME_MIN) {
    return {
      ok: false,
      error: `Workspace name must be at least ${VALIDATION_LIMITS.WORKSPACE_NAME_MIN} characters.`,
    };
  }
  if (trimmed.length > VALIDATION_LIMITS.WORKSPACE_NAME_MAX) {
    return {
      ok: false,
      error: `Workspace name cannot exceed ${VALIDATION_LIMITS.WORKSPACE_NAME_MAX} characters.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function normalizeChannelSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, VALIDATION_LIMITS.CHANNEL_NAME_MAX);
}

export function validateChannelInput(rawName: string, rawDescription: string): ValidationResult<{ name: string; description: string }> {
  const slug = normalizeChannelSlug(rawName);
  if (slug.length < VALIDATION_LIMITS.CHANNEL_NAME_MIN || !VALIDATION_LIMITS.CHANNEL_NAME_PATTERN.test(slug)) {
    return {
      ok: false,
      error: 'Channel name must be 2-40 lowercase letters, numbers, or hyphens.',
    };
  }
  const desc = rawDescription.trim().slice(0, VALIDATION_LIMITS.CHANNEL_DESC_MAX);
  return { ok: true, value: { name: slug, description: desc } };
}

export function validateInviteCode(raw: string): ValidationResult {
  const normalized = raw.trim().toUpperCase();
  if (
    normalized.length < VALIDATION_LIMITS.INVITE_CODE_MIN ||
    normalized.length > VALIDATION_LIMITS.INVITE_CODE_MAX ||
    !VALIDATION_LIMITS.INVITE_CODE_PATTERN.test(normalized)
  ) {
    return {
      ok: false,
      error: 'Invite code must be 6-16 uppercase letters, numbers, or hyphens.',
    };
  }
  return { ok: true, value: normalized };
}

export function validateMessageText(raw: string, isReply = false): ValidationResult {
  const trimmed = raw.trim();
  const max = isReply ? VALIDATION_LIMITS.REPLY_TEXT_MAX : VALIDATION_LIMITS.MESSAGE_TEXT_MAX;
  if (trimmed.length < VALIDATION_LIMITS.MESSAGE_TEXT_MIN) {
    return { ok: false, error: 'Message cannot be empty.' };
  }
  if (trimmed.length > max) {
    return {
      ok: false,
      error: `Message cannot exceed ${max} characters.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function generateInviteCode(prefix = 'YPL'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${suffix}`;
}

export function generateSlugId(base: string): string {
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleaned || 'item'}-${rand}`;
}
