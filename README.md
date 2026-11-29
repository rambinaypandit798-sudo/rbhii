# RB Assistant

> A personal AI assistant that chats, remembers, automates — and never acts without your permission.

RB Assistant is a private, Hindi-first personal assistant app. It brings chat, live voice, device control, and automation for YouTube, Telegram, WhatsApp, and Facebook into one place, with an approval gate in front of every action it takes on your behalf.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Platform](https://img.shields.io/badge/platform-Android%20%7C%20Web-blue)
![License](https://img.shields.io/badge/license-private-lightgrey)

---

## Table of Contents

- [What it does](#what-it-does)
- [Key principles](#key-principles)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Android APK](#android-apk)
- [Automation](#automation)
- [Security](#security)
- [Current status](#current-status)

---

## What it does

RB Assistant is built around one idea: the assistant works for you, but only when you say so.

- **Chat** with an AI assistant across multiple Gemini models, with a model picker.
- **Live voice workspace** — talk to the assistant hands-free.
- **Device control** — open any app by name, or place a call after confirming with you in Hindi.
- **Automation** — YouTube uploads, Telegram, WhatsApp, and Facebook, all approval-gated.
- **Memory** — the assistant remembers your projects, settings, and conversations.
- **GitHub projects** — browse and manage your repositories from inside the app.

## Key principles

1. **Nothing without permission.** Every action — a call, a message, an upload — waits for your explicit yes.
2. **Same UI, always.** The interface stays exactly as designed; new power goes behind the scenes, not over the design.
3. **Correct answers only.** The assistant says "I don't know" instead of guessing, and verifies dates, prices, and numbers before stating them.
4. **No sign-in.** The app does not ask you to create an account to use it.

## Features

### Chat & voice

- Home chat with 10 Gemini models and a model picker
- Chat history, saved locally and in the cloud
- Agent Workspace with live voice calls
- Web, code, and file previews

### Device control (Android)

- Open any app by voice command — for example, "WhatsApp kholo"
- Place calls directly after a Hindi confirmation: you say "Call Papa", the assistant asks "Papa ko call karun?", you say "Haan", and the call goes through
- Contact lookup by name (READ_CONTACTS), direct dialling (CALL_PHONE), never the dialer screen
- Known-apps map for fast app launching (WhatsApp, YouTube, Chrome, Gmail, Maps, Telegram, Instagram, Facebook, Spotify, Paytm, PhonePe, GPay, and more)

### Approval panel

- Every sensitive action appears in the Approval Panel first
- Approve or reject from the app, or from Telegram via a short-lived access code
- Builds (including the APK build) only start after approval

### Automation

| Channel   | What it does                                      | Gate        |
| --------- | ------------------------------------------------- | ----------- |
| YouTube   | Upload preparation, title, description, thumbnail, scheduling | Approval |
| Telegram  | Incoming messages shown with a suggested reply    | Approval    |
| WhatsApp  | Incoming messages shown with a suggested reply    | Approval    |
| Facebook  | Incoming messages shown with a suggested reply    | Approval    |

No reply is ever sent without your permission. All automation switches live in **Settings**.

### Telegram bot

- Private mode — only the owner can use the bot
- Secret-header verification, update deduplication, chunked delivery with progress
- `/settings` command with a time-limited access code

### Memory & storage

- Cloud memory with vector recall (Supabase)
- Encrypted local storage for tokens and settings
- Chat and settings also cached locally for offline use

## Tech stack

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Framework  | TanStack Start, React 19          |
| Language   | TypeScript                        |
| Backend    | Supabase (Postgres, Auth, Storage)|
| AI         | Google Gemini (via AI Gateway)    |
| Mobile     | Capacitor (Android)               |
| Styling    | Tailwind CSS, shadcn/ui           |
| Automation | Approval-gated service modules    |

## Project structure

```text
.
├── src/
│   ├── routes/            # App screens: Home, Chats, Projects, Skills, Settings, Previews
│   ├── components/        # UI components, ApprovalPanel, Settings switches
│   ├── lib/
│   │   ├── device-action.ts      # Device command contract (OPEN_APP, CALL, ...)
│   │   ├── device-bridge.ts      # Capacitor DeviceControl bridge
│   │   ├── automation.ts         # YouTube / Telegram / WhatsApp / Facebook automation
│   │   ├── youtube-automation.ts # YouTube upload preparation
│   │   ├── secure-ai-server.ts   # Server-side AI calls
│   │   ├── secure-storage.ts     # Encrypted token & settings storage
│   │   └── agent-correct-answers.ts # Correct-answer rules
│   └── integrations/supabase/   # Supabase client & migrations
├── android/               # Capacitor Android shell + DeviceControl plugin
├── capacitor.config.ts    # App ID: com.rb.agent
├── drizzle/               # Database migrations
└── docs/                  # Plans, reviews, and merge notes
```

## Getting started

**Requirements:** Node.js 20 or newer, and npm or Bun.

1. Install the dependencies.
2. Copy the example environment file and fill in only the services you configure. Server credentials stay private and are never committed.
3. Start the development server.
4. Open the app in your browser.

For the full local setup, see the Lovable project linked in the repository description.

## Android APK

The Android build runs through GitHub Actions (`.github/workflows/build-apk.yml`):

1. Connect this repository in Lovable and add the `GITHUB_TOKEN` secret.
2. Approve the build from the Approval Panel.
3. The workflow creates the Android platform if needed, syncs Capacitor, builds a debug APK, and uploads it as a workflow artifact.
4. Install the APK on your Android phone and test voice commands such as "WhatsApp kholo" and "Call Papa".

## Automation

Automation is configured in **Settings → Automation**:

- Turn each channel on or off individually.
- When a message arrives on a connected channel, the assistant tells you and suggests a reply — or uses the reply you dictate.
- Nothing is sent until you approve it.

## Security

- No hardcoded API keys, tokens, or passwords in the codebase — secrets come from environment variables.
- GitHub tokens are kept in encrypted storage, never in plain local storage.
- The Telegram bot runs in private mode by default.
- Preview content is rendered safely; preview HTML is not executed.
- Owner actions are gated behind the Approval Panel and short-lived Telegram access codes.

> Security is a process, not a promise: review the code in `docs/CODE-CHECK-ZIP.md` for the full audit notes.

## Current status

- ✅ Full app source in this repository
- ✅ Approval panel and device control implemented
- ✅ Automation modules for all four channels
- ✅ Direct-call flow with Hindi confirmation
- ⏳ APK build — waiting on the GitHub workflow file and `GITHUB_TOKEN` setup
- ⏳ Real-device testing on Android

---

**RB Assistant** — built for Ram Vinay, by Ram Vinay's own assistant. Private project, not for public distribution.
