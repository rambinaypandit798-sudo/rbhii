# GitHub Repo — Merge Plan (RB Assistant Final)

**Vinay ke liye | 29 November 2026**
**Repo:** RB Assistant — naam Vinay pehle se rakh chuke hain (GitHub repo naam: `RB-Assistant`)
**Status:** GitHub abhi connect nahi hai — connect hote hi repo check karke banega/push hoga. Merge ka kaam workspace mein taiyaar hai.

## Kya milaya jayega (same to same UI, koi design change nahi)

1. **Base — Vinay ki zip (8 Nov 2026, 158 files)**
   - TanStack Start + React 19 + Supabase + Lovable AI Gateway
   - Home chat (10 Gemini models), Chats, GitHub Projects page, Skills page, Settings
   - Telegram bot webhook (secret header check, dedup, private mode)
   - Supabase memory (vector embeddings + recall)
   - `.github/workflows/build-apk.yml` (APK build)
   - UI same to same rahegi — koi screen, colour ya layout change nahi.

2. **Upar se — Lovable mein aaj laga hua code (05:45 run, commit 5f95fbe7)**
   - `src/components/ApprovalPanel.tsx` — Telegram code se unlock, repo/branch, build approve
   - `src/lib/device-action.ts` — OPEN_APP / CALL / UI_AUTOMATION / SEARCH / VOICE_REPLY, KNOWN_APPS
   - `src/lib/device-bridge.ts` — phone confirm kare tabhi "ho gaya" kaho
   - `capacitor.config.ts` — appId com.rb.agent
   - `android/.../DeviceControlPlugin.java` — direct call (ACTION_CALL), app naam se kholo

3. **Upar se — merged structure ki nayi files (`rb-assistant-powerful/src/`)**
   - `automation.ts` — YouTube / Telegram / WhatsApp / Facebook, approval-gated
   - `settings-automation.tsx` — Settings mein chaaro channel ke switch
   - `youtube-automation.ts` — YouTube upload taiyaari, approval ke bina upload nahi
   - `secure-ai-server.ts` — AI route, token check + CORS limit
   - `secure-storage.ts` — encrypted storage, API key save karne se mana
   - `agent-correct-answers.ts` — agent galat jawab na de, ye rules

## Bug fix — pehle ye 4, phir merge (CODE-CHECK-ZIP.md se)

1. GitHub token plain localStorage se hatana — token sirf Lovable Secrets / server env mein.
2. AI se bana HTML iframe `srcDoc` + `allow-scripts` mein chalana band karna.
3. Web Preview iframe se `allow-same-origin` hatana.
4. Telegram private mode default ON karna — OFF ho to koi bhi bot se AI/memory use kar sakta hai.

## Agent sahi jawab de — rules

- Hindi mein jawab.
- Jo pata nahi, "pata nahi" kaho — andaza mat lagao.
- Date/price/number pehle check karo.
- Kaam hua ya nahi, sirf phone/tool ke confirm par kaho.

## Repo banne ke baad ke steps

1. GitHub connect karo (neeche link).
2. Repo banao — naam `rb-assistant`.
3. Merge hua code repo mein push karo.
4. Lovable mein wahi repo connect karo + `GITHUB_TOKEN` secret daalo.
5. Approval panel se APK build approve karo, phone par test karo: "WhatsApp kholo", "Call Papa".
