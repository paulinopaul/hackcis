# Expressive per-career branding, HUD navigation and click-only mascot

Worktree: `/tmp/opencode/hackcis-frontend-recorrido` · Branch: `feat/frontend-recorrido-scroll` · Delivery: `single-pr` (no push, no PR, no merge)
Runner: `npm test` · Types: `npm run typecheck -- --incremental false` · Assets: `npm run verify:assets -- --report-only` · Build: only in a disposable copy under `/tmp/opencode` (a build in this worktree breaks the human's dev server on port 3001).
Scope: the career page (`src/features/worky`), `src/app/fonts.ts`, `src/app/layout.tsx`. Do not touch `src/app/globals.css` (the official dark palette of the landing `/` stays intact), `docs/guia-produccion-assets.md`, or the backend (`src/ai`, `src/app/api`).
Engram mirror: **pending — unavailable.** The `engram` tool namespace was withdrawn mid-session, so `odd/expressive-career-branding/tasks` was never written. This file is the only copy.

## Specs

- **S1 — Free, expressive branding per career/family.** «Branding independiente libre y expresivo por carrera/familia en career-worlds.ts + CareerJourney». The five-official-colours rule from the previous feature is lifted for the career page only: each family gets its own palette, tones and contrasts. `C28` follows the Cloudhub reference: «C28 estilo Cloudhub azul #0084FF/#00A6FF + blanco + nubes».
- **S2 — Expressive typography via `next/font/google`.** «tipografias expresivas via next/font/google incluyendo 16-bit VT323/JetBrains Mono para programacion/software, Space Grotesk/Orbitron, Playfair Display, Syne».
- **S3 — Contrast floor.** «contraste >=4.5:1». Every ink/accent pair that carries text over a surface it is used on clears 4.5:1, measured with WCAG relative luminance.
- **S4 — Backup SVGs follow the brand.** «actualiza SVGs de respaldo y quita la restriccion de 5 colores unicos en CareerJourney.test.tsx». The drawn fallbacks take their colours from the brand variables, and the five-colour test is replaced by a contrast test.
- **S5 — Floating HUD navigation.** «Barra de navegacion HUD flotante estilo myport Navbar.astro (capsulas con iconos Lucide, nombre de carrera, retorno a Worky y aviso obligatorio)». Reference (READ-ONLY): `/home/paul/Documents/workfiles/myport/src/components/Navbar.astro`.
- **S6 — Decorative sticker layer.** «capa decorativa de stickers/estampas/motivos por tipo de carrera (SpinningSeal, SparkleStar, detalles retro/codigo/organicos) con aria-hidden y respeto a motionOff/prefers-reduced-motion».
- **S7 — Click-only narrator.** «WorkyNarrator click-only (en reposo solo se ve la mascota, al hacer clic abre/cierra su panel de audio y transcripcion)».
- **S8 — Smart mascot placement.** «posicionamiento inteligente (data-mascot-dock left/right por seccion para no tapar texto ni cifras)».
- **S9 — Verification.** «npm test, npm run typecheck -- --incremental false, npm run verify:assets -- --report-only, y npm run build en copia desechable».

## Tasks

| ID | Specs | Route | Status | Commit |
|---|---|---|---|---|
| T1 | S1–S4 | inline | done | `feat(carreras): branding expresivo libre por carrera y familia` |
| T2 | S5–S6 | inline | done | `feat(carreras): barra HUD flotante y capa de estampas por familia` |
| T3 | S7–S8 | inline | done | `feat(carreras): Worky narrador solo al clic con anclaje por seccion` |
| T4 | S9 | inline | done | `test(carreras): cubre branding, HUD, estampas y narrador al clic` |

### T1 — Expressive branding system

1. New `src/app/fonts.ts` loads `VT323`, `JetBrains_Mono`, `Space_Grotesk`, `Orbitron`, `Playfair_Display`, `Syne`, `Nunito_Sans`, `Plus_Jakarta_Sans` through `next/font/google`, each exposing a CSS variable; `src/app/layout.tsx` applies them on `<html>`. `career-worlds.ts` stays a pure module that only references those variable names, so Vitest can import it without the Next font loader.
2. `career-worlds.ts` gains eight brands — `code`, `cloud`, `health`, `creative`, `engineering`, `business`, `civic`, `services` — resolved per career id first and per area second, each with its own hero gradient, band surfaces, two inks (hero and band), two accents (hero and band) and an on-accent ink.
3. The drawn fallbacks (`CloudRack`, `Lab`) paint from `currentColor` and the brand variables instead of fixed hexes.
4. `CareerJourney.module.css` reads the band surfaces, band ink and band accent instead of `--world-deep`/`--world-surface`.

Assumption recorded: the plan's table names five families; the catalog has eight areas and 40 careers, so `business` (`C16`–`C20`, `C36`–`C38`), `civic` (`C21`, `C23`, `C24`) and `services` (`C35`, `C40`) were derived in the same spirit, and `C02`/`C29` were folded into `code`/`cloud`.

### T2 — HUD bar and sticker layer

1. `CareerHud` replaces `.bar`: a floating centred capsule with a live beacon (static when `motionOff`), the career short name, a `SparkleStar`, the `Técnica · 3a` / `Univ · 5a` tag, section capsules with Lucide icons, a `Volver a opciones` pill and the mandatory notice.
2. `CareerStickers` draws the per-brand decorative layer (`SpinningSeal` ring, `SparkleStar`, retro window frames and code tags, HUD reticles, organic blobs, blueprint grids), always `aria-hidden="true"` and `pointer-events: none`, animated only when motion is on.

### T3 — Click-only narrator and docking

1. The narrator renders only the mascot button at rest; the panel mounts on click (or Enter/Space, since it is a `<button>`) and closes with a second click or the `✕`.
2. Every band declares `data-mascot-dock="left" | "right"`; the narrator observes the visible band and moves to the free side, falling back to `right`.

### T4 — Tests and verification

Tests in `CareerJourney.test.tsx` cover: per-career brands and their fonts, the contrast floor for every brand (replacing the five-colour test), the HUD capsules and notice, the sticker layer being `aria-hidden`, the narrator being closed at rest, and the dock attributes. Then run the four commands in S9.

## Verification

Observed on `7e088e6`, every command run in the foreground:

- `npm test` — `Test Files 8 passed (8)`, `Tests 141 passed (141)`.
- `npm run typecheck -- --incremental false` — no output, exit 0.
- `npm run verify:assets -- --report-only` — exit 0, 237 `Falta archivo` incidents for career art and audio. Pre-existing: the same report at the `68d0ac5` baseline ends with the identical `... y 213 incidencias adicionales.` line, and none of those files were touched here.
- `npm run build` — `✓ Compiled successfully in 33.2s`, `✓ Generating static pages (4/4)`, `/` at 215 kB First Load JS. Run in the disposable copy `/tmp/opencode/hackcis-build-check` (deleted afterwards), never in this worktree, so the dev server on `:3001` was untouched. All eight faces self-hosted: 29 `.woff2` files under `.next/static/media` and all eight `--font-*` variables present in the emitted CSS.

Risk: item 3 (shared code others already use). `resolveCareerWorld` changed from taking an `AreaCarrera` to taking the career, and `src/app/layout.tsx` now puts the eight font variables on `<html>` for the whole app. `globals.css` is untouched and the landing never reads a `--font-*` variable, so `/` keeps the official palette and its type; what it does gain is the self-hosted font payload shared with the career pages.

## Log

- **L1.** Approved plan: `/home/paul/.gemini/antigravity-cli/brain/a1b38c22-e262-4f4d-bb38-060aa2aff0d0/implementation_plan.md`. «T1: Branding independiente libre y expresivo por carrera/familia … T2: Barra de navegacion HUD flotante estilo myport … T3: WorkyNarrator click-only … T4: Tests completos … verificacion en foreground».
- **L2.** Constraint from the human: work only in this worktree, never build here (dev server on `:3001`), keep `src/app/globals.css` intact, do not touch `docs/guia-produccion-assets.md` or the backend, no push/PR/merge.
- **L3.** The previous feature (`odd/tasks/per-career-page-identity.md`, S1) locked hue to the five official values. S1 here supersedes that for the career page only; the landing `/` keeps the official palette because `globals.css` is untouched.
- **L4.** One accent per surface was not enough: a single mid-tone accent cannot clear 4.5:1 against both a dark hero and a light band, so each brand carries `accent`/`bandAccent` and `ink`/`bandInk`. Verified by the contrast test.
- **L5.** Engram became unavailable mid-session; the mirror is pending and this file is the single source.
