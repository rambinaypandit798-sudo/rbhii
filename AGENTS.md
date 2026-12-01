<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Vite `base: "./"` is applied only when `CAPACITOR=1` (Android build); on web it breaks server function calls (406).
- All database access (memories, telegram_messages) goes through server code with the admin client; tables have RLS on with no client policies because the app has no sign-in.
- Chat models are Gemini via Lovable AI chat-completions; the allowed list lives in src/lib/models.ts and is validated server-side.
- All conversational entry points share tool-based orchestration; never claim device control or private GitHub writes without an authorized integration. Device tasks go through the `device_command` tool, which only emits the validated JSON action for the Android native layer to execute — the reply also carries that JSON in a fenced ```json block, and the agent must never claim the device already ran it.
- Agent visuals use R3F for the text-free reactor and a separate browser canvas for audio-reactive particles; the rest of the app retains its light theme.
- Live voice uses the supplied persistent relay/hook lifecycle, with a greeting-only opening and user-triggered calls to avoid unsolicited speech and paid sessions.
- Telegram administration requires a short-lived server-verified bearer code delivered only to the owner through a signed private Telegram update; never store that code persistently in browser storage.
- No sign-in screen ever: owner access is only the Telegram whitelist (owner user ID) plus the short-lived server-verified code from a signed private update; all DB access stays server-side with RLS on and no client policies.
- Permission gate: GitHub writes/commits/pushes, private-code pulls, APK builds, deletes and releases are recorded in `approvals`, sent to the owner with plan+diff, and execute only after an explicit owner /approve (src/lib/approval-gate.ts `canExecute`); completion is reported as "Boss, ye kaam ho gaya, check kar lo". build-apk.yml is workflow_dispatch only so a push cannot build.

- Device actions run only through the native DeviceControl Capacitor plugin (android/), called from src/lib/device-bridge.ts after a device_command result; the UI reports success only when the plugin resolves executed=true, because the web layer cannot verify phone actions itself.
