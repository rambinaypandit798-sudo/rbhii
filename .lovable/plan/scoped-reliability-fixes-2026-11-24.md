# Scoped reliability fixes

## User-visible outcome
Fix only existing reliability bugs in live web research, voice turn-taking/playback/subtitles, and async state/webhook processing. Preserve the current UI, layout, and five-agent structure.

## Work
1. Trace the current live-search grounding path; make searches use verified live results, expose source links when returned, and return a clear failure rather than an unsupported answer when grounding is unavailable.
2. Trace live voice events from microphone input through relay to playback and captions; fix premature delegation, duplicate transcript fragments, playback overlap/cutoff, and recoverable startup/reconnect failures without changing the interface.
3. Trace chat persistence, memory calls, and Telegram update claiming/delivery; fix confirmed lost state, unhandled errors, and duplicate processing while preserving existing database and security contracts.
4. Add focused regression tests for the repaired rules, run the relevant tests and typecheck, and verify the affected live paths where external services permit.

## Technical details
- Keep current server-function and public Telegram route boundaries; do not expose secrets or add database schema changes unless code inspection proves they are required.
- Keep source attribution attached to actual search output; do not fabricate citations or claim unavailable live results.
- Preserve current visual presentation and component structure; changes should be limited to behavior and error handling.