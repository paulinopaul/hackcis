# Journey blur reveal and real artwork slots

Worktree: `/tmp/opencode/hackcis-frontend-recorrido` · Branch: `feat/frontend-recorrido-scroll` · Baseline: `098c8c8`
Runner: `npm test` (Vitest, node environment) · Types: `npm run typecheck` · Build: `npm run build`
Scope: the C28 immersive career page only. Do not touch the backend (`src/ai`, `src/app/api`), the catalog, scoring, the V6 views for other careers, or the recorded audio.

## Specs

- **S1.** “habria que mejorar las animaciones, haciendo que lo que no se ve, se desenfoque, tal como se estaba trabajando en `/home/paul/Documents/workfiles/portafolio_web/`”.
  Port that project's reveal: an element outside the viewport is blurred, shifted down and transparent; when it enters, it resolves into focus. Reference implementation (read-only, do not modify that repo):
  - `portafolio_web/src/styles/global.css` lines 309–334: `[data-reveal] { opacity: 0; transform: translateY(30px); filter: blur(14px); transition: opacity .75s cubic-bezier(.16,1,.3,1), transform .75s …, filter .75s …; transition-delay: var(--reveal-delay, 0ms); will-change: opacity, transform, filter; }`, `[data-reveal].is-visible { opacity: 1; transform: none; filter: blur(0); }`, plus a `@media (scripting: none)` escape that shows everything.
  - `portafolio_web/src/scripts/page-effects.ts` lines 7–28: one `IntersectionObserver` at `threshold: 0.12`, `rootMargin: '0px 0px -6% 0px'`, which adds `is-visible` once and then unobserves. With `prefers-reduced-motion: reduce` every target is marked visible immediately.
- **S2.** “las animacionnes de las imagenes generadas, no se ven muy didacticas, por eso mencionaba que seria mejor que usaramos algun modelo mucho mejor para generar imagenes como google flow”.
  The inline SVG scenes are placeholders. The page must display real generated artwork per scene as soon as the file exists in the career folder, and fall back to the current SVG while it does not. No code change may be needed to adopt the art.

## Tasks

### T1 — Blur reveal across the career page

**Files:** `src/features/worky/components/CareerJourney.tsx`, `src/features/worky/components/CareerJourney.module.css`, `src/features/worky/components/CareerJourney.test.tsx`.

1. Mark every element that should resolve into focus with `data-reveal`: each `[data-band]` section, each `<li>` of the story list, each pillar `<article>` in the two `.pillars` grids, the `.facts` block and the `.reflection` paragraph. Keep `data-band` where it already is; `data-reveal` is a separate attribute so the narrator clip logic keeps working.
2. Extend the existing `IntersectionObserver` effect in `CareerJourney.tsx` to observe `[data-reveal]` as well. On intersection set `dataset.seen = 'true'` and `unobserve` that element; keep the separate `intersectionRatio >= 0.35` check on `[data-band]` that selects the narration clip. Observer options for reveal: `threshold: 0.12`, `rootMargin: '0px 0px -6% 0px'`.
3. When `motionOff` is true, or `IntersectionObserver` is unavailable, set `data-seen="true"` on every target immediately so nothing stays blurred.
4. Stagger siblings with `--reveal-delay`: `0ms`, `90ms`, `180ms` on the three pillars and the three story steps. Set it as an inline CSS variable.
5. Replace the current reveal rule in the module CSS with the blurred version, scoped to the page and gated the same way it is today:
   - inside `@media (prefers-reduced-motion: no-preference)`, `.page[data-motion='on'][data-ready='true'] [data-reveal]:not([data-seen='true'])` gets `opacity: 0; transform: translateY(30px); filter: blur(14px);`
   - `.page[data-motion='on'] [data-reveal]` gets the three transitions above plus `transition-delay: var(--reveal-delay, 0ms)` and `will-change: opacity, transform, filter`
   - add `@media (scripting: none) { .page [data-reveal] { opacity: 1; transform: none; filter: none; } }`
6. The reveal is one-way, like the reference: once an element has resolved it stays sharp when it scrolls away. Do not re-blur on exit.
7. Tests to add in `CareerJourney.test.tsx`:
   - the server markup carries `data-reveal` on all four bands, the three story steps and the pillar cards, and none of them is marked `data-seen` except the hero;
   - with `motionOff`, every `data-reveal` element is rendered with `data-seen="true"`;
   - the three story steps and the three first pillars carry the staggered `--reveal-delay` values.

### T2 — Artwork slots with SVG fallback

**Files:** `src/domain/vocational/formatters.ts`, `src/features/worky/components/CareerJourney.tsx`, `src/features/worky/components/CareerJourney.module.css`, `src/features/worky/components/CareerJourney.test.tsx`, plus a formatter test if one exists.

1. In `getCarreraAssets(slug)` add three optional moment slots alongside the existing six paths, without renaming or removing anything:
   `momentoUno: ${base}/dia-1.webp`, `momentoDos: ${base}/dia-2.webp`, `momentoTres: ${base}/dia-3.webp`.
   Extend `CarreraAssetPaths` in `src/domain/vocational/types.ts` with the same three fields. `scripts/verify-assets.ts` keeps auditing only the six required files; do not add the new ones to its required list.
2. Add a small client component inside `CareerJourney.tsx` (or its own file if cleaner), for example `SceneSlot({ src, alt, priority, children })`: it renders `<img src alt width height decoding="async" loading={priority ? 'eager' : 'lazy'} />` inside a `16 / 9` container and, on `onError` or when `src` is not given, renders `children` (the current SVG) instead. The container keeps its aspect ratio in both cases so nothing shifts while the image loads.
3. Wire the slots:
   - hero: `assets.card`, `priority`, fallback `<CloudRack />`, `alt=""` (the headline already names the place);
   - story step 1/2/3: `assets.momentoUno|Dos|Tres`, fallback `<Lab step={id} />`, `alt` describing the moment in Spanish, for example `Ilustración: comparas qué computadora sí se conecta`;
   - Qué aprenderás band: `assets.escenaEstudio`, no SVG fallback — when the file is missing render nothing, never a broken image;
   - Información band: `assets.escenaFamilia`, same rule.
4. Tests: the markup points each slot at the expected path; an image with no source falls back to the SVG; the Study and Family bands render their band text with or without their image.

### T3 — Art brief for the generated scenes

**File:** new `docs/arte-recorrido-c28.md` (hand-written; do **not** edit `docs/guia-produccion-assets.md`, which `npm run build:prompts` regenerates).

Document the four C28 slots with: destination path, what the scene must show, and a ready-to-paste English prompt for an external image model. Export spec for every file: 16:9, 1280×720, `.webp`, 150 KB or less, no text, letters, numbers, logos or watermarks baked in, consistent palette and lighting across the four. State that the page already works without these files.

| Slot | Path | Scene |
|---|---|---|
| Portada | `public/assets/carreras/redes-y-computacion-en-la-nube/card.webp` | School computer room seen wide, calm cobalt-blue cloud world, a rack and a cloud node as the subject |
| Momento 1 | `.../dia-1.webp` | Two computers side by side, one clearly offline and one working, a person comparing them |
| Momento 2 | `.../dia-2.webp` | Close view of the hands following the network cable to the wall port and the switch lights |
| Momento 3 | `.../dia-3.webp` | The same room with the screens back online and the class able to work again |

## Verification

Run in the worktree and report the exact observed result of each:

- `npm test`
- `npm run typecheck -- --incremental false`
- `npm run build`
- `npm run verify:assets -- --report-only` (must not regress: the new optional files are not required)

A browser walkthrough at `http://127.0.0.1:3001` is already running from this worktree; if you can drive a browser, confirm that scrolling resolves each band out of blur, that «Pausar efectos» leaves everything sharp and visible, and that no scene is missing when the artwork files are absent. If you cannot, say so and leave it to the parent.

## Commit

One Conventional Commit per task, in order, on `feat/frontend-recorrido-scroll`. Do not push, do not open a pull request, do not merge, do not touch the `backend/api-chat` checkout.

## Log

- **L1.** “habria que mejorar las animaciones, haciendo que lo que no se ve, se desenfoque, tal como se estaba trabajando en /home/paul/Documents/workfiles/portafolio_web/ … las animacionnes de las imagenes generadas, no se ven muy didacticas … seria mejor que usaramos algun modelo mucho mejor para generar imagenes como google flow”
- **L2.** Working agreement from this point: OpenCode writes the detailed plan, Antigravity (Herdr pane 1) writes the code.
