# Privacy shield, qualitative hallucination guard, and 40-career consultant
Repo `/home/paul/Documents/workfiles/hackcis` · branch `main` · base `81b24ec` · no commits, no build (brief).
Checks: `npm test`, `npm run typecheck -- --incremental false`. Tests live in `environment: 'node'`; every `.tsx` imports React explicitly.

## Specs

- **S1 — privacy.** `sanitizarMensajeEstudiante(texto)` and `sanitizarHistorial(messages)` redact DNI (8 digits, but never `S/` amounts or years), Peruvian phones (`+51…`, `9xxxxxxxx`), emails, URLs, `@handle`, and declared name/address/school. `ResponseMetaSchema` gains `privacidadProtegida?: boolean`. Sanitisation runs before `handleChat` and before any number extraction; no server log may print user text, PII, or a raw error that can contain it.
- **S2 — qualitative guard.** `detectarAlucinacionCualitativa(texto): string[]` blocks concrete Peruvian institutions absent from the catalogue, rankings, and employment/internship guarantees; it is wired into `revisarTexto` so every existing consumer inherits it, without weakening numeric, `%`, directive or pension≠salary guards. `promptCareerQa` injects the full verified ficha (including extra costs) plus the no-institution/no-ranking rule. `consultarFichaCarrera` resolves partial names, IDs and slugs instead of a rigid enum.
- **S3 — depth and UI.** `buscarCarreraPorTexto(query)` resolves all 40 careers with accent-insensitive exact and alias matching. `FichaCarreraSchema` gains optional `area`, `cursosRelacionados`, `gastosExtra`, `temasClave`, `unDia`, filled only from code/CSV. `respuestaDeterminista` answers topics, school courses, a typical day, extra costs, comparisons, duration, pension, requirements and work placements, and keeps blocking salaries. The main chat gains a consultor mode for the 40 careers with quick chips, a "Datos oficiales a la mano" panel, a privacy seal and "Limpiar conversación"; `CareerMiniChat` gets the same panel, seal and clear action.
- **S4 — proof.** Unit/component tests cover redaction, meta, guard rejections, the four lookup paths, the deterministic branches and the UI states; both commands pass. No `git commit`, `push`, `build`, secret read, or edit outside this repo.

## Contracts (fixed by the orchestrator)

```ts
// src/ai/privacy.ts
export type PiiCategoria = 'dni' | 'telefono' | 'email' | 'url' | 'usuario' | 'nombre' | 'direccion' | 'colegio';
export interface MensajeSanitizado { texto: string; piiDetectada: boolean; categorias: PiiCategoria[]; }
export function sanitizarMensajeEstudiante(texto: string): MensajeSanitizado;
export function sanitizarHistorial(messages: ChatMessage[]): {
  messages: ChatMessage[]; piiDetectada: boolean; categorias: PiiCategoria[];
};
// Markers: [DNI] [TELÉFONO] [CORREO] [ENLACE] [USUARIO] [NOMBRE] [DIRECCIÓN] [COLEGIO]

// src/ai/guards.ts
export function detectarAlucinacionCualitativa(texto: string): string[];

// src/ai/fichas.ts
export function buscarCarreraPorTexto(query: string): Carrera | undefined;
```

Institution matching: unambiguous names/acronyms match on word boundaries (`PUCP`, `UNI`, `UNMSM`, `UPC`, `USIL`, `UTEC`, `Cayetano`, `Senati`, `Tecsup`, `Toulouse`, `ISIL`, `Cibertec`, `IDAT`, `Certus`, `Adex`, `Le Cordon Bleu`, `Ricardo Palma`, `USMP`, `San Marcos`, `Villarreal`). Ambiguous words (`Lima`, `Callao`, `Pacífico`, `Católica`) only count when the same sentence carries an institution cue (`universidad|instituto|escuela|facultad|sede|campus|carrera|estudiar|egresad`). The approved phrase "el catálogo no lista instituciones ni universidades específicas" must never be flagged.

## UI decomposition (node-only tests)

- `src/features/worky/components/OfficialFichaCards.tsx` — pure presentational: `{ ficha: FichaCarrera; variant?: 'compact' | 'full' }`, heading `Datos oficiales a la mano`, rows for Duración, Pensión mensual, Gastos extra / requisitos, Materias del colegio, Temas clave, Salidas laborales. Reads only the optional ficha fields.
- `src/features/worky/components/PrivacySeal.tsx` — pure presentational: `{ protected: boolean; onClear?: () => void; clearLabel?: string }`. Renders the seal (`Conversación protegida` / `Se redactaron datos personales`) and the `Limpiar conversación` button when `onClear` exists.
- `src/features/worky/components/CareerConsultant.tsx` — presentational consultor panel with explicit props: careers list, selected id, search value, quick chips, messages, answer, meta, loading, error, and handlers. `WorkyWorkspace` owns state and the request; the panel never calls the API itself.
- `WorkyWorkspace` adds the mode switch (`1. Descubrir mi ruta (RIASEC)` / `2. Consultar una carrera (40 fichas)`), routes state into `CareerConsultant`, keeps `runDiscovery` untouched, and shows a one-click career cue when a discovery message names a career.
- `CareerMiniChat` keeps `{ career }`, renders `OfficialFichaCards`, `PrivacySeal` and its clear action from its own answer/meta.
- Style additions go in `src/app/globals.css`; reuse existing `.worky-official-ficha*`, `.worky-chat-*` and `.worky-source-badge` conventions.

## Tasks

- [x] T1 · S1–S2 · delegated direct: privacy module, schema flag, sanitised request path, silent logs, qualitative guard; 22 focused tests, full suite 250 and typecheck green.
- [x] T2 · S3 (AI) · delegated direct: text lookup, enriched ficha, resilient tool, richer deterministic answers; 118 focused tests, full suite 268 and typecheck green.
- [x] T3 · S3 (UI) · delegated direct: consultor mode, official-data cards, privacy seal and clear action; 15 focused tests, full suite 283 and typecheck green. Parent fixed the requirements row so requirements stay visible when a career has no extracted extra cost.
- [x] T4 · S4 · inline: full suite 287/287, typecheck 0, live browser verification, diff reviewed against the constraints; handoff at `.herdr/handoffs/opencode-privacy-shield-20261202.md`.

## Log

- L1. ATENCION: Cambia de directorio de trabajo a /home/paul/Documents/workfiles/hackcis (rama main). NO modifiques /tmp/opencode/hackcis-frontend-recorrido. Lee completamente estos dos archivos usando rutas absolutas y ejecuta todo el plan aprobado en /home/paul/Documents/workfiles/hackcis: 1) .../scratch/opencode-privacy-hallucination-brief.md 2) .../implementation_plan.md. Recuerda: NO ejecutes git commit, git push ni npm run build (solo npm test y npm run typecheck -- --incremental false al terminar). Al finalizar escribe un handoff en /home/paul/Documents/workfiles/hackcis/.herdr/handoffs/.
- Plan reconciled with the real code at `81b24ec`: `route.ts` has no logging of user text but logs the raw error object, `ResponseMetaSchema` has no extra slot, `CareerMiniChat` takes only `{ career }`, and no privacy utility exists. The plan's `CARRERA_SLUGS` reference lives in `@/data/carreras.generated`, and `cifrasDelEstudiante` is populated only on the discovery path.
- Tests run under `environment: 'node'` with no DOM library, so interactive UI is proved through pure presentational components rendered with `renderToStaticMarkup`, not clicks.
- Live check on `:3000` found that the server redacted PII but the client still kept and displayed the student's original text. The plan requires anonymising before the message reaches visible state, so `mensajeDeUsuario()` in `chat-state.ts` now sanitises on the device before the transcript, the request and `answers` receive it. Both chats use it; a test pins the redaction and that `S/ 800` and `3 años` survive.
- T3 self-review also fixed the official-data card: requirements stay visible when a career has no extracted extra cost.
- Because the browser now redacts first, the server can no longer detect that PII existed. `metaConPrivacidad(meta, piiLocal)` ORs the device-side detection into `meta.privacidadProtegida`, so the seal still appears; the flag resets when the conversation is cleared.
