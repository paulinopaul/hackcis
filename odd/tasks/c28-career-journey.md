# C28 career journey
Branch: `feat/frontend-recorrido-scroll` · Baseline: `50f0529` · Delivery: `ask-on-risk`, one cohesive pilot, about 400 authored lines.
Tests: Vitest, TypeScript, local Chromium walkthrough. Scope: C28 only; V6 navigation, sample results and other careers remain in place.

## Specs

- **S1.** “debe de dar la sensacion de un transporte a la vivencia de la carrera.” Open C28 directly into a school computer lab with an immediate problem, no blocking intro, and visible navigation.
- **S2.** “me parece mas llamativo el hecho de desplazarse y que aparezca conforme se desplaza.” Use native scrolling for “Comparás qué funciona”, “Seguís la conexión”, and “Comprobás que vuelva”. Use one scene with three states; desktop keeps it in view, mobile shows each state beside its text. Optional step controls must not gate reading.
- **S3.** “Considero que la tipografia tambien puede cambiar segun el tipo de carrera.” Apply a blueprint identity and readable type on entry, not per scroll step. Do not force papercraft on all careers.
- **S4.** “El scroll es normal, los botones y el audio son opcionales” and “con movimiento reducido, se ve la misma historia sin animaciones.” Keep the Day clip manual with a text equivalent, respect V6 pause and system reduced motion, keep keyboard access, and end with reflection and links to Study and Family.

## Tasks

- [x] **T1** (S1–S4) — Inline; entry, scene, scrolling, and accessibility share one render surface. Implementation: `43d7cff`.

## Log

- **L1.** “Entonces, implementemos el plan”
- Verified the clean V6 worktree and available local Chromium. Use the existing C28 Day MP3, not a remote synthesis call. No backend integration or second career rollout.
- RED: opened C28 from V6's Technology map in Chromium; the workplace heading did not render on the baseline.
- GREEN: 2 focused tests and 122 tests total passed; typecheck and `git diff --check` passed. Chromium desktop and mobile proved the scene, native scroll, keyboard focus and jump, motion controls, manual audio and 404 fallback, Study and Family, and unchanged C27 behavior.
- The Day MP3 matches the source bytes and runs for 12.096 s. Summary audio and family user testing remain outside this work unit.
- Rollback boundary: revert the C28-only view integration and its component, styles, two tests, README entry, and Day asset together. No backend or catalog files changed.
- Production build, 122 tests, and typecheck passed in a copied dependency tree with networking disabled and writes limited to scratch. Final Chromium entry check passed at scroll top with focus on the workplace heading and audio paused.
- Native committed assessment requested disposition of this untracked log; assess the final slice after the log is committed. Engram mirror pending.
