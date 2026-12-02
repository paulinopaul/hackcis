# UX polish — Worky framing, honest copy, scroll voice and floating companion

Worktree: `/home/paul/Documents/workfiles/hackcis` · branch `main` · base `bc6b34a`
Status: **done** (working tree, not committed). No `git commit`, `git push`, or `npm run build`; the dev server on `:3000` was only visited.

## What changed

### 1. Framing

- `src/app/globals.css`: `.worky-results-heading` is now a centered flex row with the mascot as a static, contained image (`width: clamp(140px, 18vw, 210px); height: auto; max-height: 205px; object-fit: contain`), so Worky is whole from head to feet. `.worky-route-hero > img` sits at `bottom: 4px` with 215×215 and `object-fit: contain`. The `max-width: 700px` overrides keep the small contained image instead of the old absolute full-width mask.

### 2. Honest copy and discreet privacy

- `WorkyWorkspace.tsx`: client-only `debug` state from `?debug=1`; the results source badge, chat status and footer status only render in that mode. Removed the redundant `.worky-backend-notice`; kept the human `.worky-backend-summary` (resumen + family invitation) and the demo explanation. Chat now shows a short `AVISO_ORIENTACION`, the profile summary reads `Probar con un perfil de ejemplo`, and the footer says `Worky · Orientación vocacional` / `Tus datos no se guardan en un servidor`.
- `CareerConsultant.tsx`: optional `debug` (default false) gates its badge; the note is now `Respuestas basadas en el catálogo oficial de carreras.`
- `CareerMiniChat.tsx`: telemetry and the Ollama note removed entirely.
- `PrivacySeal.tsx`: optional `hasMessages`; at rest it is a single line `Tus datos personales no se guardan` with no border or button. The seal and `Limpiar conversación` appear once there is a real turn or PII was redacted. Discovery uses real turns (`userTurns`), so the seeded greeting does not count.

### 3. Voice and floating companion

- `WorkyNarrator.tsx`: optional `career`, `scrollStarted`, `endReached`, `openRequestKey`, `onVoiceBusyChange`, all inert by default. Scrolling starts narration once, with a `Pausar`/`Silenciar` pill anchored above Worky; a blocked `play()` opens a `▶ Escuchar a Worky` invitation with no error; an unavailable clip falls back to `speechSynthesis` `es-PE`. The popover has `🔊 Voz` / `💬 Preguntar` tabs with proper `tab`/`tabpanel` wiring, opens on click in chat mode, and opens once at `#familia` unless the learner closed it. Busy state is reported to the parent.
- `CareerJourney.tsx`: narration starts after 120px of scroll (once), `#familia` is observed to set `endReached`, and the dock/clip observer skips `setNarrating` while a clip is busy, so a sentence is never cut by scrolling. The flat mini-chat is replaced by `Conversar con Worky sobre {career.nombre}`, which opens the companion chat.
- `CareerMiniChat.tsx`: `compact` mode with the curated chips plus `¿Qué gastos extra tiene?` and `¿Cómo es un día ahí?`, and the official ficha inside a `<details>` summary (its own heading suppressed to avoid duplication).
- `WorkyNarrator.module.css`: panel width/height, card and seal theming with the career band tokens, pill positioning and mobile behaviour.

## Files

Modified: `src/app/globals.css`; `src/features/worky/components/{WorkyWorkspace,CareerConsultant,CareerConsultant.test,CareerJourney,CareerJourney.module.css,CareerJourney.test,CareerJourney.interaction.test,CareerMiniChat,CareerMiniChat.module.css,CareerMiniChat.test,OfficialFichaCards,PrivacySeal,WorkyNarrator,WorkyNarrator.module.css}`.
Created: `src/features/worky/components/PrivacySeal.test.tsx`, `odd/tasks/ux-polish-worky.md` (task log, not part of the deliverable).

## Verification

| Command | Result |
|---|---|
| `npm test -- --no-cache` | 26 files, **300 passed** |
| `npm run typecheck -- --incremental false` | exit 0, no diagnostics |
| Live `http://127.0.0.1:3000` (headless Chromium, server not restarted) | Results: Worky contained whole at 210×205, zero jargon. Route: feet not cropped. Career: narration starts on scroll with the pill, `#familia` opens the chat tab with the greeting, practical chips and collapsible official data, cards readable on the light popover, zero jargon. |

## Caveats

- The live run launched Chromium with `--autoplay-policy=no-user-gesture-required`; the blocked-autoplay invitation path is covered by the interaction test rather than the live run.
- If a clip finishes after the reading band already changed, the transcript keeps the previous clip until the next band change or scroll end, because clip switching is intentionally deferred while busy.
- `CareerMiniChat.module.css` still has unused `.meta`/`.note` classes; the file was outside the writer's surface and the risk is cosmetic.
- `odd/tasks/privacy-hallucination-shield.md`, `pnpm-lock.yaml` and `pnpm-workspace.yaml` were not touched.
