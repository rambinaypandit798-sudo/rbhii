# RB Assistant Zip — Poora Code Check

**Source:** `~/workspace/user/files/rb-agent-source__2__0_fk27.zip`
**Date:** 29 November 2026, shaam
**Tareeka:** Zip ko disk par extract **nahi** kiya gaya. Koi file copy/move **nahi** ki gayi. Koi code run / build / test / install **nahi** kiya gaya. Koi git ya package-manager command **nahi** chalaya gaya. Sirf `unzip -l` se listing aur `unzip -p` se ek-ek text file stdout par padhi gayi. `.env` / secrets wali files **nahi** padhi gayin (`.env.example` bhi nahi), aur koi token / password / key ki value is report mein **nahi** likhi gayi.

**Kuch bhi badla nahi gaya — sirf check kiya gaya hai.**

---

## 1. Poori file list — kitni files, kaun se folder

- **Kul 158 entries** (files + folders) zip mein. Total size ~828 KB.
- **Version:** 8 November 2026, 06:42–06:43 (saari files ki date). Ye Lovable wala **purana version** hai — 29 Nov wale naye kaam (Approval Panel, Device Control, automation) ismein **nahi** hain.
- **Stack:** TanStack Start (React 19 + TypeScript), Vite, Tailwind CSS 4, Radix/shadcn UI, Supabase, Drizzle, Lovable AI Gateway. Package ka naam `tanstack_start_ts` hai.

### Folder-wise ginti

| Folder | Kya hai |
|---|---|
| Root config (13 files) | `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `bun.lock`, `bunfig.toml`, `components.json`, `drizzle.config.ts`, `live-vite-plugin.ts`, `README.md`, `.gitignore`, `.prettierrc`, `.prettierignore` |
| `.github/workflows/` | `build-apk.yml` — APK build workflow (1 file) |
| `drizzle/migrations/` | 4 SQL migrations + 4 snapshot JSON + 1 journal; `drizzle/schema.ts` (khali, auto-generated) |
| `public/` | `favicon.ico`, `robots.txt` |
| `src/components/` | 6 main components + `ai-elements/` (5 files) + `ui/` (50+ shadcn component files) |
| `src/hooks/` | `use-live-voice.ts`, `use-mobile.tsx` |
| `src/integrations/supabase/` | 7 files (client, server client, auth middleware/attacher, cron-auth, preview storage, types) |
| `src/lib/` | 20+ files — AI, agent tools, orchestrator, gateway, Telegram, device-action, TTS, storage |
| `src/routes/` | 10 route files + `README.md` (TanStack file-based routing) |
| `src/routes/api/public/` | `telegram.ts` — Telegram webhook (1 file) |
| `supabase/` | `config.toml` (sirf placeholder project ref) |

### Main entry points

| File | Kaam |
|---|---|
| `src/start.ts` | App start — CSRF middleware + Supabase auth attacher lagata hai |
| `src/server.ts` | Server entry — `/api/live` (live voice) ko alag se handle karta hai, baaki TanStack Start ko deta hai |
| `src/router.tsx` | Router setup (React Query + TanStack Router) |
| `src/routes/__root.tsx` | Root layout — har page ko lapet-ta hai, 404 aur error screen bhi yahi |
| `src/routeTree.gen.ts` | Auto-generated route tree — haath se edit nahi karna |
| `vite.config.ts` | Lovable TanStack config + live voice dev plugin; `CAPACITOR=1` par relative base (`./`) taaki APK mein blank screen na aaye |
| `.github/workflows/build-apk.yml` | APK build — neeche dekho |

### APK workflow (`build-apk.yml`) — kya karta hai

- Trigger: manual (`workflow_dispatch`) **aur** `main` branch par push — dono.
- Node 20 + Java 17 + Android SDK API 34 setup karta hai.
- `npm install --legacy-peer-deps`, phir `CAPACITOR=1` ke saath `npm run build`.
- `android/` folder na ho to `npx cap add android` se banata hai, phir `npx cap sync android`.
- `./gradlew assembleDebug` se debug APK banata hai aur artifact ke taur par upload karta hai (`rb-agent-debug-apk`).
- **Dhyaan do:** Zip mein `android/` folder **nahi** hai, `capacitor.config.ts` bhi **nahi** hai — Android platform har build mein fresh banaya jata hai.

---

## 2. App kya karta hai — har main component ek line mein

### Pages (routes)

| Route / File | Kaam |
|---|---|
| `/` — `routes/index.tsx` | Home chat — model picker (Gemini models), message bhejta hai, chat localStorage mein save hota hai; beech mein bada Bot button AgentWorkspace kholta hai |
| `/chats` — `routes/chats.tsx` | Save ki hui saari chat ek jagah, Clear button ke saath |
| `/projects` — `routes/projects.tsx` | GitHub repos list — Settings mein save kiya GitHub token browser se seedha `api.github.com` ko bhejta hai |
| `/skills` — `routes/skills.tsx` | Skill Add — naam + instruction likhkar nayi skill localStorage mein save hoti hai |
| `/settings` — `routes/settings.tsx` | AI model, GitHub token/repo, Telegram bot connect, Memory Vault (yaadein add/edit/delete) |
| `/web-preview` — `routes/web-preview.tsx` | Koi bhi website iframe mein kholna, ya plain words ko web search karna |
| `/code-preview` — `routes/code-preview.tsx` | Code paste karke highlight ke saath preview |
| `/file-preview` — `routes/file-preview.tsx` | File chuno — text/code/image preview (image ko `URL.createObjectURL` se dikhata hai) |
| `/api/public/telegram` — `routes/api/public/telegram.ts` | Telegram webhook — bot ke messages ka jawab deta hai (neeche detail) |

### Main components

| File | Kaam |
|---|---|
| `components/AppShell.tsx` | Har page ka header + side menu — Home, Chats, Projects, Skill Add, Web Preview, Code Preview, File Preview, Settings |
| `components/AgentWorkspace.tsx` | Full-screen agent workspace — live voice call (mic, mute, end call), chat, tool operations dikhata hai, AI se bana HTML preview iframe mein dikhata hai |
| `components/AdvancedTelegramSettings.tsx` | Telegram ki advanced settings — access code se unlock, private mode switch, prompt/greeting, 5 permissions, trigger commands, AI resume |
| `components/CodeBlock.tsx` | Code highlight + agent text render (fenced code blocks) |
| `components/ReactorHUD.tsx` + `SpiralCanvas.tsx` | Sirf visual — workspace ki animation / glow |
| `components/ai-elements/` (5 files) | Chat UI ke tukde — conversation, message, prompt-input, code-block, tool (tool states: approval-requested / approval-responded labels yahan hain, ye AI SDK ka UI hai, Vinay ka Approval Panel nahi) |
| `components/ui/` (50+ files) | shadcn/Radix UI library — button, dialog, sidebar, chart, form, etc. Standard library hai |

### Server / lib — dil wala hissa

| File | Kaam |
|---|---|
| `lib/ai.server.ts` | Lovable AI Gateway (`ai.gateway.lovable.dev`) se chat + embeddings; system prompt mein device automation protocol likha hai; memory recall (vector search) aur auto-save bhi yahi |
| `lib/orchestrator.server.ts` | Central orchestrator — AI ko tools deta hai, 50 steps tak chalata hai |
| `lib/agent-tools.server.ts` | 5 tools: `research_web` (Google Search), `recall_notes` / `save_note` (memory), `render_preview` (HTML preview), `device_command` (Android), `github_read_file` (public repo padhna) |
| `lib/agent.functions.ts` | Server functions — sendChat, memories list/add/update/delete, Telegram status/connect, private mode, web search |
| `lib/agent-store.ts` | Browser localStorage mein settings / memory / chat save karna (`rb.settings`, `rb.memory`, `rb.chat`) |
| `lib/models.ts` | 10 Gemini models ki list (Lite/Flash/Pro), default Gemini 3 Flash |
| `lib/device-action.ts` | Device command ka zod schema — sirf 4 type: OPEN_APP, UI_AUTOMATION, SEARCH, VOICE_REPLY (CALL nahi hai) |
| `lib/telegram-settings.ts` | Telegram bot ki settings schema, 5 permissions, owner whitelist, command expand |
| `lib/telegram-admin.server.ts` | Settings access code (15 min expiry, SHA-256 hash) issue/verify karna |
| `lib/live-relay.server.ts` | Live voice relay — Lovable gateway ke live model (`gpt-live-1`) se WebSocket voice call |
| `lib/tts.ts` | Browser speech — bolkar sunana (TTS) aur speech recognition (STT); recognition ki bhasha `en-US` set hai, Hindi nahi |
| `lib/gateway/` (3 files) | AI gateway access guard (402/403 par AI pause), run-id tracking |
| `hooks/use-live-voice.ts` | Live voice call ka React hook — connect, mute, transcripts, usage seconds |
| `integrations/supabase/` | Supabase client (browser + server service-role), auth middleware, session attacher, cron auth, preview storage |

### Database (Drizzle migrations)

| Migration | Kya banata hai |
|---|---|
| `0000_memory_and_telegram.sql` | `memories` table (vector embedding 768) + `telegram_messages` table + `match_memories()` vector search function; RLS on, sirf `service_role` ko access |
| `0001_app_settings.sql` | `app_settings` table (key-value, jsonb) |
| `0002_telegram_update_deduplication.sql` | `telegram_updates` table — ek update do baar process na ho |
| `0003_telegram_recoverable_delivery.sql` | `claim_telegram_update()` function — 5 min lease ke saath update claim karna, reply aur delivery progress save karna |

### Telegram bot ka flow (poora padha gaya)

1. Telegram webhook `/api/public/telegram` par aata hai — secret header (`x-telegram-bot-api-secret-token`) ko timing-safe compare se check karta hai; galat ho to 401.
2. Update ko `claim_telegram_update()` se claim karta hai (deduplication + 5 min lease) — crash ho to dobara try ho sakta hai.
3. Private mode ON ho to sirf owner Telegram user hi use kar sakta hai, baaki ko "Access Denied".
4. `/settings` command par owner ko 15-min access code bhejta hai (Telegram par), jo Settings panel unlock karta hai.
5. `/start` par greeting; baaki message par orchestrator se jawab banakar 4000-char chunks mein bhejta hai; har chunk ki delivery progress DB mein save hoti hai.
6. Chat history Supabase `telegram_messages` mein save hoti hai.

---

## 3. Kya hai / kya nahi hai

| Sawaal | Jawab |
|---|---|
| Sign-in hai ya nahi? | **App mein sign-in screen nahi hai** — koi login/signup page, koi signIn/signUp/OAuth call nahi mila. Lekin Supabase auth ka infrastructure hai: browser session attach hota hai (`auth-attacher.ts`), aur preview mein login share hota hai (`previewAuthStorage.ts`). Matlab UI mein sign-in nahi hai, par neeche auth ki wiring maujood hai. Vinay ka "no sign-in" rule UI ke hisaab se poora hai. |
| Automation (YouTube / Telegram / WhatsApp / Facebook) hai ya nahi? | **YouTube, WhatsApp, Facebook — bilkul nahi hai.** Koi file, koi code, koi naam tak nahi mila. **Telegram — haan, bot reply hai** (webhook + orchestrator), lekin woh sirf aaye hue message ka jawab deta hai; koi schedule, koi auto-reply, koi suggested reply, koi approval gate nahi hai. |
| Approval Panel hai ya nahi? | **Nahi hai.** `ai-elements/tool.tsx` mein "Awaiting Approval" sirf AI SDK ke tool state ka label hai — Vinay wala Approval Panel (Haan/Na se pehle koi kaam na ho) is zip mein kahin nahi hai. `save_note` tool mein ek chhota approval rule hai (agar message mein remember/save/store/note likha ho to approval nahi mangta) — ye ulta hai, approval kam karta hai. |
| Device control (app kholna, call karna) hai ya nahi? | **Aadha hai.** `device-action.ts` mein sirf JSON contract hai — OPEN_APP, UI_AUTOMATION, SEARCH, VOICE_REPLY. **CALL type nahi hai**, contact se number dhoondhna nahi hai, KNOWN_APPS list nahi hai. Aur asli native code (Android plugin, `capacitor.config.ts`, `android/` folder) zip mein **bilkul nahi hai** — woh sirf workflow mein `npx cap add android` se banta hai. Matlab AI command bana sakta hai, par phone par chalane wala hissa is zip mein nahi hai. |
| "Hey RB" wake-word hai ya nahi? | **Nahi hai.** Wake-word, Porcupine, "Hey RB" — koi zikr nahi mila. Voice hai (live voice call + browser speech recognition), lekin wake-word se jagna nahi hai. |
| Memory hai ya nahi? | **Haan, do jagah.** Cloud: Supabase `memories` table + vector embeddings (768-dim), `match_memories()` se recall, aur chat se auto-save (15+ chars wale message). Local: browser localStorage mein chat + settings + skills. |
| Model selector hai ya nahi? | **Haan.** 10 Gemini models, Home aur Settings dono jagah picker hai. |
| Agent workspace hai ya nahi? | **Haan.** Full-screen workspace — live voice, chat, tool operations, HTML preview. |
| GitHub connection hai ya nahi? | **Haan, aadha.** Projects page GitHub token se repo list karta hai; Settings mein token + repo save hota hai; `github_read_file` tool public repo padh sakta hai. Push/write nahi hai. |
| Live voice hai ya nahi? | **Haan.** `/api/live` relay + `use-live-voice` hook — mic se bolna, transcript, usage seconds. |

### Ek aur gadbad — naam ki spelling

`lib/ai.server.ts` ke system prompt mein likha hai: **"Ram Binay Pandit"**. Vinay ka naam is tarah likha hai — ye check karna chahiye ki ye sahi hai ya galat spelling hai, kyunki baaki jagah "Ram" hi likha hai.

---

## 4. Security issues

Koi bhi value (key/token/password) is report mein **nahi** likhi gayi hai. Sirf file ka naam aur khatra likha hai.

### 1. GitHub token plain localStorage mein — `src/lib/agent-store.ts` + `src/routes/projects.tsx` + `src/routes/settings.tsx`

- Settings mein dala gaya GitHub token `rb.settings` key ke saath browser localStorage mein **plain JSON** mein save hota hai.
- Phir Projects page wahi token browser se seedha `api.github.com` ko `Authorization: Bearer` header mein bhejta hai.
- **Khatra:** Browser mein chalne wali koi bhi script/extension is token ko padh sakti hai. Token mil jaye to GitHub account ki repo access mil sakti hai.
- **Fix (merged structure mein hai):** Token kabhi browser storage mein save nahi karna — `secure-storage.ts` isi liye banaya gaya hai, aur token sirf server/Secrets mein rakhna hai.

### 2. AI se bana HTML iframe mein chalaya jata hai — `src/components/AgentWorkspace.tsx` + `src/lib/operation-output.ts`

- `render_preview` tool se aaya HTML `previewHtml()` se nikalkar iframe mein `srcDoc` ke saath `sandbox="allow-scripts"` mein render hota hai.
- **Khatra:** AI ka likha HTML/scripts app ke andar chal sakte hain. Ye wahi pattern hai jo pehle RB-Ai review mein khatarnak mana gaya tha.
- **Fix:** Ye hissa merged structure mein **nahi liya gaya** hai — sahi faisla hai.

### 3. Web Preview iframe mein `allow-same-origin` + `allow-scripts` — `src/routes/web-preview.tsx`

- Web preview iframe ka sandbox hai: `allow-scripts allow-same-origin allow-forms allow-popups`.
- **Khatra:** `allow-scripts` aur `allow-same-origin` ek saath ho to sandboxed page sandbox se bahar nikal sakta hai (ye mashhoor kamzori hai).
- **Fix:** `allow-same-origin` hatana hoga, ya preview ko alag origin par rakhna hoga.

### 4. Telegram bot — private mode default OFF — `src/lib/telegram-settings.ts` + `src/routes/api/public/telegram.ts`

- Private mode ek alag setting hai; default mein band rehta hai (jab tak ON na kiya jaye).
- Private mode OFF ho to **koi bhi** jo bot ko dhoondh le, usse baat karke Vinay ke AI credits aur memory use kar sakta hai.
- Achhi baat: webhook par secret header check hai (timing-safe), update deduplication + lease hai, settings code SHA-256 hash ke saath 15 min expiry par hai.
- **Fix:** Private mode ko default ON rakhna, ya pehli baar bot connect karte hi ON kar dena.

### 5. Owner Telegram ID code mein hardcoded + Settings screen par dikhta hai — `src/lib/telegram-settings.ts`, `src/lib/telegram-settings.test.ts`, `src/components/AdvancedTelegramSettings.tsx`

- Owner ki Telegram user ID code mein constant ke taur par likhi hai, test file mein bhi hai, aur Settings screen par text mein dikhayi bhi jati hai.
- **Khatra:** Ye koi password nahi hai, lekin ek personal identifier hai jo code ke saath ghumta hai. ID badalni ho to code badalna padega.
- **Fix:** ID ko env/Secrets se lena, aur UI par dikhana band karna.

### 6. Service-role key server par RLS bypass karti hai — `src/integrations/supabase/client.server.ts`

- Server client `SUPABASE_SERVICE_ROLE_KEY` use karta hai jo Row Level Security ko bypass karta hai.
- Ye design ke hisaab se theek hai (server-side admin kaam), lekin iska matlab hai: server code mein koi bhi bug seedha poori database khol deta hai. Isliye server functions par input validation (zod) ka hona zaroori hai — yahan sendChat, memory aur Telegram functions mein zod validation hai, ye achhi baat hai.

### Jo check kiya aur **nahi** mila (achhi baat)

- **Koi hardcoded API key/token/password nahi mila** — saare secrets sirf env names se aate hain (`LOVABLE_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `LOVABLE_CRON_SECRET`). Pattern search mein koi literal key value nahi mili.
- **Koi CORS config nahi mila** — `cors()` ya `Access-Control-Allow-Origin` kahin nahi hai. Ye Express app nahi hai (TanStack/Nitro hai), isliye khula CORS wala khatra yahan us tarah nahi hai.
- **Koi `eval()`, `child_process`, server par command chalana, ya `window.open` nahi mila.**
- **Koi `.env` file zip mein nahi hai** — sirf `.env.example` ka naam listing mein hai, use padha nahi gaya.
- **AI route par auth:** AI calls Lovable AI Gateway se hoti hain aur `LOVABLE_API_KEY` server env se aati hai — browser se seedha provider key nahi jati. Lekin web chat (`sendChat`) par koi user-level auth check nahi hai — jo bhi app khole, woh chat kar sakta hai (kyunki app mein sign-in hi nahi hai). Ye Vinay ke rule ke hisaab se theek hai, par jaanna zaroori hai.

---

## 5. Merged structure se comparison — duplicate kya, naya kya

Merged structure: `~/workspace/rb-assistant-powerful/src/` (ApprovalPanel, device-action, automation, secure-ai-server, secure-storage, settings-automation, youtube-automation)

### Zip mein hai, merged structure mein nahi hai (zip se lena hai)

| Cheez | Kahan se |
|---|---|
| Poora TanStack Start app — chat, routes, AppShell, UI | `src/routes/`, `src/components/` |
| AI orchestrator + 5 tools (research, memory, preview, device, GitHub read) | `lib/ai.server.ts`, `lib/orchestrator.server.ts`, `lib/agent-tools.server.ts` |
| Gemini model list + picker (10 models) | `lib/models.ts`, `routes/index.tsx` |
| Telegram webhook — secret check, dedup/lease, chunk delivery, private mode | `routes/api/public/telegram.ts`, `lib/telegram-admin.server.ts` |
| Supabase memory — vector embeddings + recall + auto-save | `lib/ai.server.ts`, migration 0000 |
| Live voice relay + hook (gpt-live-1) | `lib/live-relay.server.ts`, `hooks/use-live-voice.ts` |
| GitHub Projects page + public repo read | `routes/projects.tsx`, `agent-tools.server.ts` |
| Skills page, code/file/web preview pages | `routes/skills.tsx`, `code-preview.tsx`, `file-preview.tsx`, `web-preview.tsx` |
| APK workflow (push + manual trigger) | `.github/workflows/build-apk.yml` |
| TTS/STT helper (browser speech) | `lib/tts.ts` — lekin recognition `en-US` hai, Hindi nahi |

### Merged structure mein hai, zip mein nahi hai (naya kaam — duplicate nahi)

| Cheez | File |
|---|---|
| Approval Panel — Haan/Na se pehle koi kaam nahi | `src/ApprovalPanel.tsx` |
| CALL action + contacts se number + KNOWN_APPS (app naam se kholo) | `src/device-action.ts` (zip wale mein CALL nahi hai) |
| Android native plugin — ACTION_CALL, READ_CONTACTS | `src/DeviceControlPlugin.java` (zip mein android code bilkul nahi) |
| `capacitor.config.ts` (appId com.rb.agent) | `src/capacitor.config.ts` (zip mein nahi hai) |
| Automation — YouTube/Telegram/WhatsApp/Facebook, sirf suggest, bhejta nahi | `src/automation.ts` |
| Settings mein 4 channel ke switch | `src/settings-automation.tsx` |
| YouTube upload taiyaari — approval-gated | `src/youtube-automation.ts` |
| Secure AI server — token check + limited CORS + rate limit | `src/secure-ai-server.ts` (zip ka AI Lovable gateway se hai, ismein alag token check nahi hai) |
| Encrypted storage — API key save karne se mana | `src/secure-storage.ts` |

### Duplicate / takraav — dhyaan dene wali baatein

1. **`device-action.ts` do jagah hai, alag content ke saath.** Zip wale mein sirf 4 action type hain (CALL nahi); merged wale mein CALL + KNOWN_APPS + contact fields hain. Milate waqt **merged wala rakhna hai**, zip wala nahi — warna "Call Papa" wala kaam toot jayega.
2. **AI ka rasta do tarah ka hai.** Zip: Lovable AI Gateway (`LOVABLE_API_KEY`, server env). Merged `secure-ai-server.ts`: apna token check + provider keys. Dono ko milana hai to ek rasta chunna hoga — dono ek saath nahi.
3. **Storage do tarah ki hai.** Zip: localStorage plain (`rb.settings` mein GitHub token bhi). Merged: encrypted storage + key save karne se mana. Milate waqt **merged wala rakhna hai**, warna security issue #1 wapas aa jayega.
4. **Telegram settings do jagah hain.** Zip: Advanced Telegram Settings (code se unlock, 5 permissions). Merged: `automation.ts` + `settings-automation.tsx` (4 channel switch). Dono ka kaam alag hai — ek bot ki settings, doosra automation ke switch. Dono rakhne hain, ek ko doosre se badalna nahi hai.
5. **Preview wala hissa nahi milana.** Zip ka `render_preview` (AI HTML ko iframe mein chalana) aur web-preview ka `allow-same-origin` sandbox — ye merged structure mein jaan-boojhkar nahi liye gaye. Milate waqt inhe chhod dena hai.

---

## 6. Kaun si files padhi, kaun si nahi

### Poori padhi gayi (naam)

`package.json`, `README.md`, `vite.config.ts`, `src/server.ts`, `src/start.ts`, `src/router.tsx`, `.github/workflows/build-apk.yml`, `drizzle/schema.ts`, 4 SQL migrations, `src/routes/index.tsx`, `__root.tsx`, `projects.tsx`, `chats.tsx`, `settings.tsx`, `skills.tsx`, `code-preview.tsx`, `file-preview.tsx`, `web-preview.tsx`, `README.md` (routes), `src/routes/api/public/telegram.ts`, `src/lib/ai.server.ts`, `agent.functions.ts`, `agent-tools.server.ts`, `agent-store.ts`, `models.ts`, `device-action.ts`, `device-action.test.ts`, `answer-source.ts`, `answer-source.test.ts`, `telegram-settings.ts`, `telegram-settings.test.ts`, `orchestrator.server.ts`, `gateway/access.server.ts`, `gateway/run-id.ts`, `gateway/gateway-helpers.server.ts`, `integrations/supabase/client.ts`, `client.server.ts`, `auth-middleware.ts`, `auth-attacher.ts`, `cron-auth.ts`, `telegram-admin.server.ts`, `telegram-admin.functions.ts`, `components/AppShell.tsx`, `components/AgentWorkspace.tsx` (poora, 120+ lines head + baaki scan), `components/AdvancedTelegramSettings.tsx`, `components/CodeBlock.tsx`, `hooks/use-live-voice.ts` (head 60 lines + scan), `lib/tts.ts`, `lib/operation-output.ts`, `lib/live-relay.server.ts` (head 50 lines + scan), `.gitignore`, `drizzle.config.ts`, `live-vite-plugin.ts` (head 30 lines), `supabase/config.toml`.

Iske alawa **saari** `.ts` / `.tsx` / `.js` / `.json` / `.yml` / `.sql` files par grep chalaya gaya (security patterns: keys, CORS, eval, innerHTML, sign-in, wake-word, YouTube/WhatsApp/Facebook, approval, CALL, capacitor) — uske results upar likhe hain.

### Poori nahi padhi — sirf naam/listing + grep se check ki

- `src/components/ui/` ke 50+ shadcn files — standard UI library hai, sirf grep se check kiye (ek jagah `dangerouslySetInnerHTML` mila: `ui/chart.tsx` mein, jo shadcn chart ka standard style injection hai).
- `src/components/ai-elements/` ke 5 files — grep + `tool.tsx` ke approval labels check kiye; poora code nahi padha.
- `src/components/ReactorHUD.tsx`, `SpiralCanvas.tsx` — sirf visual animation, grep se check kiye.
- `src/hooks/use-mobile.tsx`, `src/lib/error-capture.ts`, `error-page.ts`, `lovable-error-reporting.ts`, `src/lib/answer-source.test.ts` ke alawa baaki chhoti lib files — grep se check kiye.
- `src/routeTree.gen.ts`, `src/integrations/supabase/types.ts` — auto-generated files, nahi padhe.
- `tsconfig.json`, `eslint.config.js`, `components.json`, `bunfig.toml`, `.prettierrc`, `.prettierignore`, `bun.lock` — config/lock files, nahi padhe.
- `public/favicon.ico` — binary hai, nahi padha. `public/robots.txt` — listing mein hai, nahi padha.
- `.env.example` — **jaan-boojhkar nahi padha** (secrets wali file, rule ke hisaab se).

### Padhne mein fail hui files

**Koi nahi.** Jo bhi text file `unzip -p` se mangi gayi, woh mil gayi aur padhi gayi.

---

## 7. Agla kadam

1. **Ye zip purana version hai (8 Nov).** Ismein Approval Panel, Device Control, automation — kuch nahi hai. Isliye is zip ko base banana hai, aur merged structure (`rb-assistant-powerful/src/`) ki nayi files ko iske upar milana hai — ulta nahi.
2. **Pehle security fix:** GitHub token ko localStorage se hatana (`secure-storage.ts` wala rasta), preview HTML chalana band karna, web-preview iframe se `allow-same-origin` hatana, Telegram private mode default ON karna.
3. **Phir milana:** zip ka app (chat, AI, Telegram webhook, memory, live voice, GitHub page) + merged ki nayi files (ApprovalPanel, CALL device control, automation, settings switches, YouTube automation).
4. **Takraav wali 2 files par dhyaan:** `device-action.ts` mein merged wala rakhna (CALL wala), aur storage mein merged wala rakhna (encrypted wala).
5. **Naam check:** system prompt mein "Ram Binay Pandit" likha hai — Vinay se confirm karna hai ki ye spelling sahi hai ya nahi.
6. **Iske baad hi:** Lovable mein apply (credit aane par, Vinay ki haan ke baad) aur APK build (GitHub repo + `GITHUB_TOKEN` ke baad), phir asli phone par test — "WhatsApp kholo" aur "Call Papa".
