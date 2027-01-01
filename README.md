# Yaply

Yaply is a real-time team workspace and chat application built with **Next.js App Router**, **Firebase Authentication + Cloud Firestore**, and **server-side Gemini AI routes**. It organizes group conversations into invite-only workspaces, topic channels, slide-over reply threads, and pinned announcements.

---

## Core Features

- **Workspace Rooms & Invite Codes**: Create isolated team workspaces, generate shareable `YPL-` invite codes, and join existing rooms.
- **Topic Channels & Live Sync**: Switch between `#channels` backed by real-time Firestore `onSnapshot` listeners with optimistic demo preview support.
- **Slide-Over Thread & Pinned Drawers**: Move side conversations into nested thread drawers (`Escape` to close), pin important updates, react with quick reactions, edit/delete authored messages, and filter channel messages.
- **Server-Side AI Summaries & Reply Drafts**:
  - `POST /api/ai/summarize` generates a structured digest (`Summary`, `Decisions`, `Action Items`) over recent channel or thread messages.
  - `POST /api/ai/suggest-reply` drafts a tone-matched reply before posting.
- **Google Authentication & Demo Mode**: Sign in via Firebase Google OAuth with clear domain diagnostic hints (`lib/firebase-auth-error.ts`), or explore locally using built-in sample workspaces (`Capstone Group 04` and `CS Study Club`).

---

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, `motion/react`, `lucide-react`, self-hosted fonts (`Bricolage Grotesque`, `DM Sans`, `JetBrains Mono`)
- **Backend & Persistence**: Firebase Authentication, Cloud Firestore (`firestore.rules` + `firebase-blueprint.json`)
- **AI Integration**: `@google/genai` inside Next.js API Route Handlers (`/app/api/ai/*`)
- **Testing**: `node:test` + `node:assert/strict`

---

## Project Structure

```text
app/
  api/ai/
    summarize/route.ts      # Server-side channel/thread digest endpoint
    suggest-reply/route.ts  # Tone-matched reply drafting endpoint
  layout.tsx                # Local font setup & page metadata
  page.tsx                  # Auth gate, demo toggle, and workspace entry
components/
  AuthLanding.tsx           # Public landing page and workspace preview
  Composer.tsx              # Message composer with AI draft controls
  MessageRow.tsx            # Message row, reactions, edit/delete/pin toolbar
  PinnedDrawer.tsx          # Slide-over pinned message viewer
  ThreadDrawer.tsx          # Slide-over nested reply drawer
  WorkspaceSidebar.tsx      # Workspace switcher, invite code, and channel list
  YaplyWorkspace.tsx        # Main workspace layout orchestrator
hooks/
  useWorkspaceData.ts       # Firestore subscriptions, demo store, and CRUD hooks
lib/
  chat-logic.ts             # Pure filtering, formatting, and reaction helpers
  demo-seed.ts              # Sample workspaces and channels for preview mode
  firebase-auth-error.ts    # Actionable Firebase Auth error formatter
  firestore-chat.ts         # Firestore queries and real-time listeners
  gemini.ts                 # Server-only Gemini SDK client helper
  validation.ts             # Shared input limits synced with firestore.rules
public/
  yaply-project-guide.pdf   # 4-page architecture & presentation handout
```

---

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and set your Gemini API key:

   ```bash
   GEMINI_API_KEY="your_gemini_api_key"
   APP_URL="http://localhost:3000"
   ```

   Ensure your Firebase configuration is present in `firebase-applet-config.json` and your deployment domain is listed under **Firebase Console > Authentication > Settings > Authorized domains**.

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser (or `http://localhost:3000/?autostart=1` to open the demo workspace directly).

---

## Scripts & Verification

```bash
npm run dev       # Start Next.js development server on port 3000
npm run build     # Build production bundle
npm run lint      # Run ESLint across the codebase
npx tsx --test lib/chat-logic.test.ts   # Run unit tests for pure logic & validation
```
