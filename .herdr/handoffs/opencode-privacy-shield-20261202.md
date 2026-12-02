# Privacy shield, anti-hallucination guard, and 40-career consultant

Worktree: `/home/paul/Documents/workfiles/hackcis` · branch `main` · base `81b24ec`
Status: **done** (working tree, not committed). No `git commit`, `git push`, or `npm run build` was run, and no secret or `.env.local` was read.

## What changed

### 1. Minor privacy shield

- `src/ai/privacy.ts` [new] — `sanitizarMensajeEstudiante` and `sanitizarHistorial` redact DNI, Peruvian phones (`+51…`, 9 digits), emails, URLs, `@handle`, declared name, address and school, with ordered idempotent rules so `S/ 800` and `3 años` survive.
- `src/ai/schemas.ts` — `ResponseMetaSchema.privacidadProtegida?: boolean`, plus the retrocompatible optional ficha fields used by workstream 3.
- `src/app/api/chat/route.ts` and `src/ai/worky-service.ts` — sanitise before the agent (therefore before `numerosEnTexto`/`cifrasDelEstudiante`) and set the flag; logs now carry fixed context plus `error.name` only.
- `src/features/worky/lib/chat-state.ts` — `mensajeDeUsuario()` redacts on the device before the turn enters visible state, the request or `answers`; `metaConPrivacidad()` ORs the local detection into the meta so the seal still appears when the server never sees the PII.

### 2. Anti-hallucination guard

- `src/ai/guards.ts` — `detectarAlucinacionCualitativa()` blocks concrete institutions absent from the catalogue, rankings and employment/internship guarantees, wired into `revisarTexto` so every consumer inherits it. `Lima`, `Callao`, `Pacífico` and `Católica` only trigger with an institution cue in the same sentence; the approved "el catálogo no lista instituciones ni universidades específicas" stays clean. Existing numeric, `%`, directive and pension≠salary guards untouched.
- `src/ai/prompts.ts` — `promptCareerQa` injects extra costs, school courses, key topics and the three day moments, plus the no-institution/no-ranking/no-guarantee rule.
- `src/ai/tools.ts` — `consultar_ficha_carrera` accepts a free-text name/ID/slug and resolves it instead of failing on a rigid enum.

### 3. Depth and UI

- `src/ai/fichas.ts` — `buscarCarreraPorTexto()` with accent-insensitive exact and alias matching for all 40 careers; `toFicha()` fills `area`, `cursosRelacionados`, `gastosExtra`, `temasClave`, `unDia` from CSV/editorial only.
- `src/ai/fallback-service.ts` — deterministic answers for topics/courses, typical day, extra costs, two-career comparison, duration, pension, requirements and work placements; salary block preserved.
- `src/features/worky/components/WorkyWorkspace.tsx` — chat mode switch (`1. Descubrir mi ruta (RIASEC)` / `2. Consultar una carrera (40 fichas)`), consultor state and request via `requestCareerAnswer`, career cue from the latest discovery message, clear actions for both modes.
- `src/features/worky/components/CareerConsultant.tsx` [new], `OfficialFichaCards.tsx` [new], `PrivacySeal.tsx` [new] — presentational consultor panel (search + 40-career select + chips), "Datos oficiales a la mano" cards, privacy seal and "Limpiar conversación".
- `src/features/worky/components/CareerMiniChat.tsx` — same cards, seal and clear action; quick replies, input, error and retry preserved.
- `src/app/globals.css` — styles for the new classes with a `max-width: 719px` stacking rule.

## Files

Modified: `src/ai/{fallback-service,fallback.test,fichas,guards,prompts,schemas,tools,worky-service}.ts`, `src/app/api/chat/{route,route.test}.ts`, `src/app/globals.css`, `src/features/worky/components/{CareerMiniChat,WorkyWorkspace}.tsx`.
Created: `src/ai/{privacy,privacy.test,guards.test,fichas.test}.ts`, `src/features/worky/components/{OfficialFichaCards,OfficialFichaCards.test,CareerConsultant,CareerConsultant.test,CareerMiniChat.test,PrivacySeal}.tsx`, `src/features/worky/lib/{chat-state,chat-state.test}.ts`, `odd/tasks/privacy-hallucination-shield.md` (task log, not part of the feature).

## Verification

| Command | Result |
|---|---|
| `npm test -- --no-cache` | 25 files, **287 passed** |
| `npm run typecheck -- --incremental false` | exit 0, no diagnostics |
| Live check on `http://127.0.0.1:3000` (headless Chromium) | consultor shows 40 options, curated chips, official cards for Medicina Humana and the privacy seal; clearing removes the answer; a discovery message with `DNI 71234567`, `987654321` and an email is announced as redacted and no raw value appears in the page |

`npm run build` was intentionally not run (Antigravity owns it in a clean archive). The dev server was only navigated, never restarted.

## Caveats

- The UI is tested under `environment: 'node'` with `renderToStaticMarkup`; click handlers are proved structurally and the main flows were exercised in the live browser check above.
- The institution rule is conservative by design: a sentence like "quiero estudiar en Lima" carries the `estudiar` cue and is treated as an institutional mention.
- The 9-digit phone pattern also redacts a bare 9-digit amount; amounts with `S/` and years are protected.
- The deterministic comparison only triggers with a comparison cue or the second career's full name, to avoid false positives on shared words.
- Untracked `pnpm-lock.yaml` and `pnpm-workspace.yaml` were already present before this task and were not touched.
