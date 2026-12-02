# Ollama ⇄ frontend integration + BuildSOL audio

Objective: connect the Worky frontend to `/api/chat`, make Ollama resilience honest, and generate BuildSOL narration MP3s for the 26 profile-recommended careers.
Branch: main (no commits per handoff brief). Test runner: `vitest` (`npm test`), types: `npm run typecheck`.

## Specs

- S1: `ollamaConfigFromEnv()` default model is `qwen2.5:3b`.
- S2: `.env.example` documents `qwen2.5:3b` default and `qwen3.8:latest` option; `.env.local` holds provider/base URL/model/timeout.
- S3: `getAiStatus()` matches installed/loaded models tolerating a `:latest` suffix; route tests still pass with Ollama unreachable.
- S4: `src/features/worky/lib/chat-client.ts` exposes typed `fetchAiStatus`, `requestDiscoveryTurn`, `requestCareerAnswer` with an injectable fetcher and schema validation.
- S5: Worky chat uses live `/api/chat` discovery turns, quick replies, free text, direct result, error recovery, and shows honest Ollama/fallback status.
- S6: Results show real recommendations, official ficha fields, summary, family invitation and source metadata.
- S7: `CareerMiniChat` mounts inside `#familia` before `WorkyNarrator` and answers career questions with `career_qa` plus ficha metadata, without changing WorkyNarrator rest state or HUD sections.
- S8: Unit tests cover chat-client validation/errors and Ollama tag matching.
- S9: `scripts/generate-sol-audio.ts` builds the 26 profile-recommended careers' `audio-resumen.mp3` / `audio-dia.mp3` via BuildSOL, supports `--ids`, `--profiles`, `--force`, `--dry-run`, never prints the key, skips existing non-empty MP3s, and validates output.
- S10: `README.md` documents the unified setup (Ollama + `.env.local` + `npm run generate:audio:sol`).
- S11: `npm test` and `npm run typecheck -- --incremental false` pass.

## Tasks

- [x] T1 [S1,S2,S3] Ollama config/resilience. inline.
- [x] T2 [S4] chat-client typed helpers. inline.
- [x] T3 [S5,S6] WorkyWorkspace live integration. inline.
- [x] T4 [S7] CareerMiniChat + mount. inline.
- [x] T5 [S8] unit tests. inline.
- [x] T6 [S9] audio generation script + package script. inline.
- [ ] T7 [S9] run generation + verify assets. 48/50 generated; C40 audio-resumen/audio-dia blocked by BuildSOL credit balance (1 character left).
- [x] T8 [S10] README. inline.
- [x] T9 [S11] full checks: 227 tests pass, typecheck pass (incremental false).

## Log

- L1: user request verbatim (brief): implement complete Ollama↔frontend integration and BuildSOL TTS audio generation; do not commit/push; never print SOL_API_KEY/.env.local; preserve Vitest suites and DOM contracts; Spanish UI copy.
- L2: baseline 215 tests pass before changes.
- L3: BuildSOL endpoint is `POST /v1/text-to-speech` (docs at buildsol.ai/docs); `POST /v1/speech` is 404. Default voice resolves to Peru female young `v_pckmx71rc38qog`.
- L4: Ollama status matches `qwen3.8` against `qwen3.8:latest`; route tests keep passing at `127.0.0.1:9`.
- L5: `eval-agent.ts P01` reached real Ollama tool calls on qwen2.5:3b (questions produced by the model), but some turns timed out or exhausted the step budget and used the deterministic fallback. This is model-quality behavior, not a wiring failure.
- L6: BuildSOL generation produced 48 of the 50 missing MP3s. The account had 9 223 characters and the run needed 9 596, so `C40 turismo-y-hoteleria` remains with 0 of 2 files (165 + 209 characters needed). Re-running with at least 374 characters completes it.
- L7: `npm run verify:assets -- --report-only` runs as requested; the global audit still reports pre-existing missing WebP/MP3 assets for careers outside the 26 target set.
