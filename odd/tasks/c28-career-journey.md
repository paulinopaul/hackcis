# C28 career journey
Branch: `feat/frontend-recorrido-scroll` · Baseline: `50f0529` · Delivery: `ask-on-risk`, one cohesive pilot.
Tests: Vitest, TypeScript, local Chromium walkthrough. Scope: C28 only; V6 navigation, sample results and other careers remain in place.

## Specs

- **S1.** “debe de dar la sensacion de un transporte a la vivencia de la carrera.” Open C28 directly into a school computer lab with an immediate problem, no blocking intro, and visible navigation.
- **S2.** “me parece mas llamativo el hecho de desplazarse y que aparezca conforme se desplaza.” Native scrolling reveals the page; optional controls never gate reading.
- **S3.** “Considero que la tipografia tambien puede cambiar segun el tipo de carrera.” Apply world palette, edge shape and type on entry, not per scroll step. Do not force papercraft on all careers.
- **S4.** “El scroll es normal, los botones y el audio son opcionales” and “con movimiento reducido, se ve la misma historia sin animaciones.” Manual clip with visible text, V6 pause and system reduced motion respected, keyboard access, reflection plus Study and Family reachable.
- **S5.** Review of the first pilot: “pense que se usaria la skill instalada para diseño web y mejora de ui, o al decir desplazable, me referia alo mas: [cloud hosting landing page, 3D mascot IP]”, “INcluso que la mascota cambie de color y tematica, tal que acompañe y sea de el quien salga la voz dentro de la pagina.” Full-bleed landing-style bands, mascot themed per career family, floating with the learner, and the voice belongs to it. Decision: “sigue flotando”.

## Tasks

- [x] **T1** (S1–S4) — First pilot: scene inside the Day tab. Implementation: `43d7cff`. Superseded by T2 after review.
- [x] **T2** (S1–S5) — Inline; full-bleed five-band career page plus the floating Worky narrator, replacing the boxed pilot.

## Log

- **L1.** “Entonces, implementemos el plan”
- RED: opened C28 from V6's Technology map in Chromium; the workplace heading did not render on the baseline.
- GREEN (T1): 122 tests, typecheck, sandboxed production build and a Chromium walkthrough passed. Commits `43d7cff` and `23830c4`.
- **L2.** User reviewed T1 and rejected it: too plain, and “desplazable” meant a full landing-style page with a themed mascot narrating. Chose the floating mascot over an anchored one.
- Antigravity (Herdr pane, brainstorming skill) proposed the five full-width bands, the mascot-as-narrator pattern and the per-family world tokens; this task implements that proposal with the floating variant.
- The frontend branch still carried the old C28/C34 SOL scripts, which no longer match the recorded clips. Updated both and regenerated `docs/guia-produccion-assets.md`.
- Rollback boundary: revert the journey page, narrator, world tokens, their tests, the C28-only switch in `WorkyWorkspace`, the full-bleed `main` rule, README and the two audio assets together. No backend, catalog or scoring files changed.

## Verification

- `npm test`, `npm run typecheck`, `npm run build` — recorded below.
- Chromium desktop 1440×900: full-bleed hero owns the viewport, H1 focused at scroll top, mascot fixed and tinted, narration clip switches to the Day clip on the story band without moving the panel, manual play/pause, transcript on demand, section anchors, «Pausar efectos» swaps to the still mascot with every band visible, C27 keeps V6's hotspot view, zero page errors.
- Chromium mobile 390×844 with reduced motion and every career asset returning 404: no horizontal overflow, hero actions clear of the panel, readable fallback instead of a broken player, all four bands reachable, zero page errors.
