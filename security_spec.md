# Dispatch Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **PII Isolation**: User email addresses reside exclusively at `/users/{userId}/private/info`, readable and writable only by `request.auth.uid == userId`. Public profiles (`/users/{userId}`) never store email, phone, or address.
2. **Master Gate Membership**: Access to any workspace channel, message, or thread reply requires an active membership document at `/workspaces/{workspaceId}/members/{request.auth.uid}`. Membership revocation synchronously removes access to all nested subcollections.
3. **Zero Privilege Escalation**: A user joining via invite code cannot self-assign `role: "owner"` unless they are the workspace's `ownerId` created atomically in the same batch.
4. **No Blanket Workspace Listing**: `/workspaces` and `/inviteCodes` disallow `list` queries so users cannot scrape all rooms or invite codes; users list only `/users/{uid}/memberships` where `userId == request.auth.uid`.
5. **Identity & Timestamp Integrity**: Every created message, reply, channel, and workspace enforces `authorId == request.auth.uid` (or `createdBy` / `ownerId`), `createdAt == request.time`, and `updatedAt == request.time`.
6. **Atomic Thread Counters**: Creating a thread reply requires updating the parent message's `replyCount` by `+1` in the same batch (`getAfter()`), and a message cannot be created with a forged `replyCount != 0`.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Target Path | Adversarial Payload / Attack | Expected Rule Verdict |
|---|---|---|---|
| 1 | `/users/victim/private/info` | Non-owner authenticated `get` to read victim's email | `PERMISSION_DENIED` |
| 2 | `/workspaces/ws1/members/attacker` | Non-owner sets `role: "owner"` when joining an existing workspace | `PERMISSION_DENIED` |
| 3 | `/workspaces/ws1/members/attacker` | Joining with a bogus `inviteCode: "WRONG1"` | `PERMISSION_DENIED` |
| 4 | `/workspaces` | Authenticated `list` query attempting to enumerate all workspaces | `PERMISSION_DENIED` |
| 5 | `/inviteCodes` | Authenticated `list` query attempting to scrape invite codes | `PERMISSION_DENIED` |
| 6 | `/workspaces/ws1/channels/general/messages/m1` | Non-member attempts to read or post in `#general` | `PERMISSION_DENIED` |
| 7 | `/workspaces/ws1/channels/general/messages/m1` | Member spoofs `authorId: "someone-else"` on create | `PERMISSION_DENIED` |
| 8 | `/workspaces/ws1/channels/general/messages/m1` | Shadow field injection (`isAdmin: true` or `extraField: 1`) on create | `PERMISSION_DENIED` |
| 9 | `/workspaces/ws1/channels/general/messages/m1` | Value poisoning: `text` exceeds 4000 chars or `text: ""` | `PERMISSION_DENIED` |
| 10 | `/workspaces/ws1/channels/general/messages/m1` | Non-author member tries to overwrite `text` of another user's message | `PERMISSION_DENIED` |
| 11 | `/workspaces/ws1/channels/general/messages/m1` | Forged `createdAt` client timestamp (`new Date(0)`) instead of `request.time` | `PERMISSION_DENIED` |
| 12 | `/workspaces/ws1/channels/general/messages/m1/replies/r1` | Unverified user (`email_verified: false`) or oversized ID (`>128` chars) creates a reply | `PERMISSION_DENIED` |
