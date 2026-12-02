# Official art direction for the career journey

Worktree: `/tmp/opencode/hackcis-frontend-recorrido` · Branch: `feat/frontend-recorrido-scroll` · Baseline: `364130a`
Runner: `npm test` · Types: `npm run typecheck -- --incremental false` · Build: `npm run build` (never in this worktree while the dev server runs; use a copy)
Scope: the career page visual system, the narrator mascot and the art brief. Do not touch the backend (`src/ai`, `src/app/api`), the catalog, scoring or the recorded audio.

## Specs

- **S1 — Official palette, unalterable.** `#101426` main background · `#20263D` surfaces and secondary elements · `#8662F5` purple accent · `#45D6C0` turquoise accent · `#F5F1E8` light neutral. The career page currently uses an invented bright-blue palette (`#1768D9`, `#3A95FF`, amber `#FBBF24`, white bands). Replace it. The interface is dark, elegant, modern and cinematic, like the landing.
- **S2 — Per-career variation inside the official system.** “cambiando detalles segun la carrera, ya sea el color, estilo de colores o recursos, pero en su mayoria manteniendo cierto estilo visual de la pagina principal.” Variation is allowed in: which official accent leads, the edge shape, the scene props and the typography pairing. It is not allowed to introduce colours outside the five official values; softer or stronger steps must be derived from them with opacity, never as new hues.
- **S3 — The mascot changes colour and outfit per career.** “No, esta bien que la mascota cambie de color y 'traje' segun la pagina, le da mas inmercion.” The silhouette, proportions, face and papercraft construction stay the same character; colour, outfit and props follow the career family. Until the themed artwork exists, keep the current CSS tint over the base mascot as the fallback.
- **S4 — Everything generated belongs to one universe.** Premium 3D papercraft, folded paper and cardboard textures, isometric miniature dioramas, soft shadows, ambient occlusion, cinematic lighting, subtle depth of field. No generic cartoon, plastic textures, excessive neon, photorealistic humans, childish aesthetics, visual clutter, text or watermarks.

## Tasks

### T1 — Rebuild the world tokens on the official palette

**Files:** `src/features/worky/lib/career-worlds.ts`, `src/features/worky/components/CareerJourney.module.css`, `src/features/worky/components/CareerJourney.tsx`, `src/features/worky/components/WorkyNarrator.module.css`, `src/app/globals.css`, tests.

1. Replace the `CareerWorld` colour fields with the official system. Keep the field names the CSS already consumes where possible; the CSS variables must end up as:
   - `--world-hero-from: #101426`, `--world-hero-to: #20263D` (same for every family: the dark cinematic base),
   - `--world-surface: #20263D`, `--world-deep: #101426`, `--world-ink: #F5F1E8`,
   - `--world-accent`: the family's lead accent, `--world-accent-2`: the other one,
   - `--world-accent-soft`: `color-mix(in srgb, var(--world-accent) 22%, transparent)` — derived, not a new hue.
   Delete `calmBand`, `storyBand`, `studyBand`, `closeBand` as independent hues; bands now alternate `--world-deep` and `--world-surface`.
2. Lead accent per family: `Tecnología`, `Ingeniería`, `Industria` lead with `#45D6C0`; `Salud`, `Negocios`, `Sociales y comunicación`, `Arte y diseño`, `Servicios` lead with `#8662F5`. The non-lead accent stays available for secondary strokes. The default world leads with `#8662F5`.
3. Keep the existing per-family variation that is not colour: `edge` (`clouds` for Tecnología, `arch` for Salud, etc.) and the display/body type pairing. Body text stays at 16 px or more.
4. Contrast: `#F5F1E8` on `#101426` and on `#20263D`, and `#101426` on the accents. Every pairing must clear 4.5:1; if the highlighted headline word on the lead accent does not, use `#101426` as its ink and say so in the file.
5. Align the landing tokens in `src/app/globals.css` `:root` with the official values: `--worky-bg: #101426`, `--worky-panel: #20263D`, `--worky-violet: #8662F5`, `--worky-cyan: #45D6C0`, `--worky-ink: #F5F1E8`. Leave `--worky-panel-soft`, `--worky-violet-light`, `--worky-muted` and `--worky-border` as derived values; adjust them only if the result breaks contrast, and keep every other rule untouched.
6. Repaint the two inline SVG scenes in `CareerJourney.tsx` (`CloudRack`, `Lab`) with the official values only: surfaces on `#20263D`, background on `#101426`, strokes and live signals on the accents, paper highlights on `#F5F1E8`. They must read as the same universe as the landing, not as a blue diagram.
7. Tests: the world of a turquoise-led family and of a purple-led family resolve to the official hex values; no module under `src/features/worky` contains a colour outside the five official values plus `transparent`, `currentColor`, `color-mix`, `#ffffff`/`#000000` used only with opacity — assert this with a regex over the two source files.

### T2 — Mascot skin per career family

**Files:** `src/features/worky/lib/career-worlds.ts`, `src/features/worky/components/WorkyNarrator.tsx`, `src/features/worky/components/CareerJourney.tsx`, tests.

1. Add `mascot: { src?: string; filter: string }` to the world: `src` points at `/assets/worky-v6/mascota/<familia>.webp`, where `<familia>` is the area slug produced by `slugifyEs(area)` from `src/domain/vocational/formatters.ts` (`tecnologia`, `salud`, …). `filter` keeps the current CSS tint as the fallback.
2. `WorkyNarrator` takes the world's mascot: it renders the themed `src` when it loads, and on `onError` or when `src` is absent falls back to the base mascot (`/assets/worky-v6/2dfc0e02a7c4309f.gif`, or the `.still.webp` when motion is off) with the family `filter` applied. The themed file is a still image: keep the existing float animation for it, and drop the float when motion is off.
3. Never change the mascot's alt text per career: it stays `Worky, tu acompañante de orientación`.
4. Tests: the narrator points at the family file; a failed themed image falls back to the base mascot with the family filter; motion off uses the still base.

### T3 — Official art brief and prompt system

**File:** rewrite `docs/arte-recorrido-c28.md`. Do not touch `docs/guia-produccion-assets.md` (generated by `npm run build:prompts`).

Structure it as a reusable prompt system, in Spanish for the explanations and English for the prompts:

1. **Reference to attach.** `public/assets/worky-v6/2dfc0e02a7c4309f.still.webp` is the mandatory mascot reference for every generation.
2. **Locked base prompt** (English, copied verbatim into every generation, never edited): premium 3D papercraft, handcrafted folded paper and cardboard textures, isometric miniature diorama, geometric shapes, realistic materials, soft shadows, ambient occlusion, cinematic lighting, subtle depth of field; dark cinematic atmosphere; official palette listed with its five hex values and their role; mascot consistency clause allowing only pose, expression and the career outfit/colour change; the avoid list from S4; and the export spec — 16:9, 1280×720, `.webp`, 150 KB or less, no text, letters, numbers, logos or watermarks.
3. **Variation layer**, one short English block per career family naming only: lead accent, props and environment. Write `Tecnología` and `Salud` in full as the two worked examples, and leave the table rows for the remaining six families to fill in.
4. **C28 slots**, with destination path and its own scene sentence appended to the base prompt: `card.webp`, `dia-1.webp`, `dia-2.webp`, `dia-3.webp` (same scenes as today) plus the new `public/assets/worky-v6/mascota/tecnologia.webp` — Worky in a turquoise network-technician outfit, same character, transparent or `#101426` background.
5. State that the page already works without any of these files.

## Verification

Report the exact observed result of each:

- `npm test`
- `npm run typecheck -- --incremental false`
- `npm run build` — only inside a disposable copy of the worktree, never in the worktree itself: a build here overwrites the `.next` of the dev server the human is using on port 3001.
- `npm run verify:assets -- --report-only`

## Commit

One Conventional Commit per task, in order, on `feat/frontend-recorrido-scroll`. No push, no PR, no merge.

## Log

- **L1.** Official identity delivered by the user: style, palette, mascot consistency, universe consistency, and the English generation prompt used for the landing images.
- **L2.** User correction: the mascot may change colour and outfit per page because it increases immersion; the character itself stays the same.
- **L3.** The bright-blue hero and the white bands were an invention of the previous slice and are replaced here.
