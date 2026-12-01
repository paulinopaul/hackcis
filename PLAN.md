# Plan Maestro de Arquitectura e Implementación — Worky

Documento técnico y operativo del proyecto **Worky**, alineado con [manantial-carreras.csv](./manantial-carreras.csv) (`C01`–`C40`) y [manantial-perfiles.csv](./manantial-perfiles.csv) (`P01`–`P10`). Diseñado para que un equipo de 4 integrantes trabaje en paralelo sin conflictos de Git, garantizando identidad visual propia por carrera (`4 WebP + 2 MP3` por carrera = 240 assets) y contingencia offline para la demo en vivo.

---

## 1. Estado Actual del Proyecto

- [x] **Etapa 0 — Contratos, Scaffolding y Guías Cerradas (COMPLETADA)**
  - Proyecto Next.js (App Router + TypeScript + Tailwind CSS v4 + Framer Motion + `ai` + `@ai-sdk/google` + `zod` + `vitest`) inicializado.
  - Contratos de dominio y tematización en [`src/domain/vocational/`](./src/domain/vocational/types.ts).
  - Normalización automática desde CSV mediante [`scripts/sync-csv.ts`](./scripts/sync-csv.ts) → [`src/data/carreras.generated.ts`](./src/data/carreras.generated.ts) y [`src/data/perfiles.generated.ts`](./src/data/perfiles.generated.ts).
  - 4 bloques editoriales paralelos en [`src/data/editorial/`](./src/data/editorial/bloque-1.ts) + 40 carpetas listas en `public/assets/carreras/[slug]/`.
  - Guía cerrada con los 160 prompts papercraft y 80 guiones base SOL generada en [`docs/guia-produccion-assets.md`](./docs/guia-produccion-assets.md).
  - Auditoría de assets [`scripts/verify-assets.ts`](./scripts/verify-assets.ts) y pruebas de contrato [`src/data/carreras.test.ts`](./src/data/carreras.test.ts) pasando.
- [ ] **Etapa 1 — Pipeline Paralelo de Contenido y Assets (4 × 10)**
- [ ] **Etapa 2 — Motor Vocacional Híbrido e IA (`/api/chat`)**
- [ ] **Etapa 3 — Interfaz de 3 Estados, Temas Dinámicos y Audio SOL**
- [ ] **Etapa 4 — Integración, Pruebas de Estrés y Plan B Offline**
- [ ] **Etapa 5 — Despliegue en Vercel y Coreografía de Demo**

---

## 2. Decisiones de Arquitectura y Mejoras Clave

| Área | Riesgo evitado | Solución implementada en la arquitectura |
|---|---|---|
| **Datos y Git** | Un único `carreras.ts` editado por 4 personas genera conflictos continuos de merge. | Base inmutable autogenerada (`*.generated.ts`) + **4 módulos editoriales aislados** (`bloque-1..4.ts`). Cero colisiones y validación 40/40 en compilación. |
| **Temática visual por carrera** | Un solo fondo neutro hace que todas las carreras luzcan iguales al expandir el recorrido. | Sistema **`CareerVisualTheme`** en [`themes.ts`](./src/domain/vocational/themes.ts) con variables CSS (`--career-bg`, `--career-surface`, `--career-accent`, `--career-accent-soft`) y `paperMotifs` propios por carrera. |
| **Coherencia de 240 assets** | Prompts improvisados por 4 personas rompen el estilo papercraft o el encuadre. | [`scripts/build-prompts.ts`](./scripts/build-prompts.ts) combina un núcleo papercraft invariable con la paleta y escena de cada carrera en [`docs/guia-produccion-assets.md`](./docs/guia-produccion-assets.md). |
| **Motor Vocacional IA** | Dejar que el LLM evalúe 40 filas en frío aumenta latencia y arriesga ignorar presupuesto o notas (`AD/A/B/C`). | **Motor híbrido**: pre-scoring determinista en TypeScript (RIASEC + notas + presupuesto en soles + duración) + Gemini 2.5 Flash con `z.enum` estricto sobre los 40 slugs. |
| **Mini-chat Contextual** | Usar un tool call extra (`responderDudaCarrera`) agrega un round-trip de red innecesario. | Modo `career_qa` con `activeCarreraId`: el Route Handler inyecta directamente la fila única de esa carrera en el System Prompt. |
| **Costos (`S/ 0`) y gastos extra** | Mostrar `0` sin contexto confunde a las familias (en Perú significa opción pública/beca). | [`formatters.ts`](./src/domain/vocational/formatters.ts) formatea `Desde S/ 0 (opción pública/beca) hasta S/ X/mes` y extrae gastos extra de `requisitos` (instrumental, insumos, examen médico). |
| **Audio SOL en navegador** | El `autoplay` estricto bloquea el audio si no nace de un clic del usuario. | Disparo síncrono al hacer clic en tarjeta/pestaña + reproductor persistente (`playing \| paused \| blocked \| muted`). |

---

## 3. Arquitectura del Sistema y Flujo Interactivo

### 3.1 Capas del Sistema

```mermaid
flowchart TB
    subgraph Client["Frontend Next.js + Framer Motion (src/features/worky)"]
        State["WorkySessionReducer (fase: chat | opciones | recorrido)"]
        Theme["CareerThemeResolver (CSS Variables --career-*)"]
        E1["Estado 1: Chat Central + Selector P01-P10"]
        E2["Estado 2: 3 Tarjetas Papercraft Tematizadas + Chat Dock"]
        E3["Estado 3: Canvas Expandido Tematizado + Voz SOL + Mini-chat"]
        Fallback["Plan B Offline (Ctrl+Shift+Alt+W)"]
    end

    subgraph API["Backend Route Handler (/api/chat)"]
        Router["Zod Discriminator (discovery | career_qa)"]
        Scorer["Pre-Scoring Determinista (RIASEC + Notas + Soles)"]
        Gemini["Gemini 2.5 Flash (@ai-sdk/google)"]
    end

    subgraph Data["Datos, Temas y Assets (40 x 6 = 240)"]
        CSVs["manantial-carreras.csv / manantial-perfiles.csv"]
        Gen["carreras.generated.ts + perfiles.generated.ts"]
        Ed["editorial/bloque-1..4.ts (1 archivo por Dev)"]
        Assets["/public/assets/carreras/[slug]/ (4 WebP + 2 MP3)"]
    end

    CSVs -->|"scripts/sync-csv.ts"| Gen
    Gen --> Scorer
    Ed --> Scorer
    Ed --> Theme
    State --> Theme
    State --> E1 & E2 & E3
    Fallback -.->|"Sin red"| State
    E1 & E3 -->|"POST /api/chat"| Router
    Router --> Scorer
    Scorer --> Gemini
    E2 & E3 -->|"Static WebP / MP3"| Assets
```

### 3.2 Flujo de Usuario en 5 Bloques

```mermaid
sequenceDiagram
    actor Est as Estudiante / Perfil P01-P10
    participant UI as Canvas Worky (3 Estados)
    participant API as /api/chat (Scoring + Gemini)
    participant SOL as Assets Estáticos (WebP + MP3 SOL)

    Note over Est,UI: Bloque 1: Chat Central (fase = 'chat')
    Est->>UI: Inicia charla o carga perfil demo (P01-P10)
    UI->>API: mode = 'discovery'
    API-->>UI: Máx. 5 preguntas situacionales + chips rápidos + 1 restricción práctica

    Note over API,UI: Bloque 2: Cruce Inteligente (RIASEC + Realidad)
    API->>API: Pre-scoring (notas AD-C, soles, duración) + emitirRecomendaciones
    API-->>UI: 3 slugs válidos + porQueEncaja + invitacionFamilia

    Note over UI,SOL: Bloque 3: Despliegue de Caminos (fase = 'opciones')
    UI->>UI: Framer Motion layoutId encoge chat abajo a la derecha
    UI->>SOL: Renderiza 3 tarjetas papercraft tematizadas (card.webp) + audio resumen

    Note over Est,SOL: Bloque 4: Recorrido Expandido (fase = 'recorrido')
    Est->>UI: Clic en tarjeta (aplica paleta de esa carrera y habilita audio)
    UI->>SOL: Carga escena-dia.webp + reproduce audio-dia.mp3
    Est->>UI: Explora pestañas: Día (escena-dia) / Estudio (escena-estudio) / Familia (escena-familia)

    Note over Est,API: Bloque 5: Bucle de Decisión (Mini-chat)
    Est->>UI: Abre mini-chat flotante y pregunta sobre esa carrera
    UI->>API: mode = 'career_qa' + activeCarreraId
    API-->>UI: Respuesta acotada solo al registro CSV activo + invitación familiar
    Est->>UI: "Volver a mis 3 opciones" para comparar en familia
```

---

## 4. Estructura de Carpetas del Repositorio

```text
hackcis/
├── PLAN.md                                 # Este plan maestro
├── manantial-carreras.csv                  # Fuente canónica (40 carreras: C01-C40)
├── manantial-perfiles.csv                  # Fuente canónica (10 perfiles: P01-P10)
├── docs/
│   └── guia-produccion-assets.md           # 160 prompts papercraft + 80 guiones SOL
├── public/assets/
│   ├── audio/                              # Opcional: bienvenida / cierre global
│   └── carreras/[slug]/                    # 40 carpetas creadas (6 archivos c/u en Etapa 1)
│       ├── card.webp                       # 16:9, <= 150 KB
│       ├── escena-dia.webp                 # 16:9, <= 150 KB
│       ├── escena-estudio.webp             # 16:9, <= 150 KB
│       ├── escena-familia.webp             # 16:9, <= 150 KB
│       ├── audio-resumen.mp3               # <= 20 s
│       └── audio-dia.mp3                   # <= 20 s
├── scripts/
│   ├── sync-csv.ts                         # [Etapa 0] CSV -> *.generated.ts
│   ├── build-prompts.ts                    # [Etapa 0] Genera docs/guia-produccion-assets.md
│   └── verify-assets.ts                    # [Etapa 0] Audita 40 x 6 archivos y <= 150 KB
└── src/
    ├── domain/vocational/
    │   ├── types.ts                        # [Etapa 0] Contratos centrales
    │   ├── themes.ts                       # [Etapa 0] 8 presets + resolveCareerThemeCssVars()
    │   ├── formatters.ts                   # [Etapa 0] Soles, requisitos extra, rutas de assets
    │   ├── scoring.ts                      # [Etapa 2] Pre-scoring RIASEC + notas + presupuesto
    │   └── scoring.test.ts                 # [Etapa 4] Tests Vitest frente a P01..P10
    ├── data/
    │   ├── carreras.generated.ts           # [Etapa 0] Autogenerado
    │   ├── perfiles.generated.ts           # [Etapa 0] Autogenerado
    │   ├── editorial/
    │   │   ├── bloque-1.ts                 # [Etapa 0/1] C01 - C10 (Dev 1)
    │   │   ├── bloque-2.ts                 # [Etapa 0/1] C11 - C20 (Dev 2)
    │   │   ├── bloque-3.ts                 # [Etapa 0/1] C21 - C30 (Dev 3)
    │   │   └── bloque-4.ts                 # [Etapa 0/1] C31 - C40 (Dev 4)
    │   ├── carreras.ts                     # [Etapa 0] Ensamble 40/40
    │   ├── perfiles.ts                     # [Etapa 0] P01..P10
    │   ├── carreras.test.ts                # [Etapa 0] Tests de integridad de contratos
    │   └── fallback-demos.ts               # [Etapa 4] Plan B offline
    ├── ai/
    │   ├── prompts.ts                      # [Etapa 2] System prompts (Discovery vs Career Q&A)
    │   ├── schemas.ts                      # [Etapa 2] Zod schemas + z.enum(CARRERA_SLUGS)
    │   └── worky-service.ts                # [Etapa 2] AI SDK + Gemini 2.5 Flash
    ├── features/worky/
    │   ├── state/use-worky-session.ts      # [Etapa 3] Reducer global de 3 estados + audio
    │   └── components/
    │       ├── WorkyWorkspace.tsx          # [Etapa 3] LayoutGroup + CSS vars dinámicas
    │       ├── TopControlBar.tsx           # [Etapa 3] Selector P01-P10 + trigger Plan B
    │       ├── ChatPanel.tsx               # [Etapa 3] Chat (E1), dock (E2), mini-chat (E3)
    │       ├── QuickReplyChips.tsx         # [Etapa 3] Chips rápidos
    │       ├── OptionsCanvas.tsx           # [Etapa 3] 3 tarjetas papercraft tematizadas
    │       ├── CareerTourCanvas.tsx        # [Etapa 3] Escena expandida + temática + 3 tabs
    │       └── SolAudioPlayer.tsx          # [Etapa 3] Control Silenciar/Reproducir
    └── app/
        ├── api/chat/route.ts               # [Etapa 2] Route Handler
        ├── globals.css                     # [Etapa 0] Variables --career-*
        ├── layout.tsx
        └── page.tsx
```

---

## 5. Catálogo Normalizado de las 40 Carreras (Bloques 1–4)

| ID | Nombre (`manantial-carreras.csv`) | Slug bloqueado | Tipo / Años | Pensión ref. (S/) | Preset visual | RIASEC base | Bloque |
|---|---|---|---|---|---|---|---|
| `C01` | Ingeniería de Sistemas | `ingenieria-de-sistemas` | Univ. / 5 | 0 – 2200 | `tech-blueprint` | `I, R, C` | B1 |
| `C02` | Ciencia de Datos | `ciencia-de-datos` | Univ. / 5 | 0 – 2400 | `tech-blueprint` | `I, C` | B1 |
| `C03` | Ingeniería de Software | `ingenieria-de-software` | Univ. / 5 | 900 – 2500 | `tech-blueprint` | `I, R, A` | B1 |
| `C04` | Ciberseguridad | `ciberseguridad` | Univ. / 5 | 900 – 2400 | `tech-blueprint` | `I, R, C` | B1 |
| `C05` | Ingeniería Electrónica | `ingenieria-electronica` | Univ. / 5 | 0 – 2200 | `engineering-kraft` | `R, I` | B1 |
| `C06` | Ingeniería Industrial | `ingenieria-industrial` | Univ. / 5 | 0 – 2300 | `engineering-kraft` | `E, I, C` | B1 |
| `C07` | Ingeniería Civil | `ingenieria-civil` | Univ. / 5 | 0 – 2400 | `engineering-kraft` | `R, I, C` | B1 |
| `C08` | Ingeniería Mecánica | `ingenieria-mecanica` | Univ. / 5 | 0 – 2200 | `engineering-kraft` | `R, I` | B1 |
| `C09` | Ingeniería Ambiental | `ingenieria-ambiental` | Univ. / 5 | 0 – 1900 | `engineering-kraft` | `I, R, S` | B1 |
| `C10` | Ingeniería de Minas | `ingenieria-de-minas` | Univ. / 5 | 0 – 2300 | `engineering-kraft` | `R, I, E` | B1 |
| `C11` | Medicina Humana | `medicina-humana` | Univ. / 7 | 0 – 4500 | `health-botanical` | `I, S` | B2 |
| `C12` | Enfermería | `enfermeria` | Univ. / 5 | 0 – 1800 | `health-botanical` | `S, I, R` | B2 |
| `C13` | Psicología | `psicologia` | Univ. / 5 | 0 – 2000 | `health-botanical` | `S, I` | B2 |
| `C14` | Odontología | `odontologia` | Univ. / 5 | 0 – 3000 | `health-botanical` | `R, I, S` | B2 |
| `C15` | Nutrición y Dietética | `nutricion-y-dietetica` | Univ. / 5 | 0 – 1900 | `health-botanical` | `I, S` | B2 |
| `C16` | Administración | `administracion` | Univ. / 5 | 0 – 2100 | `business-editorial` | `E, C, S` | B2 |
| `C17` | Contabilidad | `contabilidad` | Univ. / 5 | 0 – 1800 | `business-editorial` | `C, E` | B2 |
| `C18` | Economía | `economia` | Univ. / 5 | 0 – 2500 | `business-editorial` | `I, C, E` | B2 |
| `C19` | Marketing | `marketing` | Univ. / 5 | 700 – 2400 | `business-editorial` | `E, A, S` | B2 |
| `C20` | Negocios Internacionales | `negocios-internacionales` | Univ. / 5 | 700 – 2500 | `business-editorial` | `E, S, C` | B2 |
| `C21` | Derecho | `derecho` | Univ. / 6 | 0 – 2200 | `social-parchment` | `E, S, I` | B3 |
| `C22` | Ciencias de la Comunicación | `ciencias-de-la-comunicacion` | Univ. / 5 | 0 – 2200 | `social-parchment` | `A, S, E` | B3 |
| `C23` | Educación | `educacion` | Univ. / 5 | 0 – 1200 | `social-parchment` | `S, A` | B3 |
| `C24` | Trabajo Social | `trabajo-social` | Univ. / 5 | 0 – 1300 | `social-parchment` | `S, E` | B3 |
| `C25` | Arquitectura | `arquitectura` | Univ. / 5 | 0 – 2700 | `creative-collage` | `A, R, I` | B3 |
| `C26` | Diseño Gráfico | `diseno-grafico` | Univ. / 5 | 600 – 2300 | `creative-collage` | `A, E` | B3 |
| `C27` | Desarrollo de Software | `desarrollo-de-software` | Téc. / 3 | 0 – 900 | `tech-blueprint` | `R, I` | B3 |
| `C28` | Redes y Computación en la Nube | `redes-y-computacion-en-la-nube` | Téc. / 3 | 0 – 900 | `tech-blueprint` | `R, I, C` | B3 |
| `C29` | Soporte de Tecnologías de la Información | `soporte-de-tecnologias-de-la-informacion` | Téc. / 3 | 0 – 700 | `tech-blueprint` | `R, S, C` | B3 |
| `C30` | Diseño y Desarrollo Web | `diseno-y-desarrollo-web` | Téc. / 3 | 350 – 900 | `tech-blueprint` | `A, I, R` | B3 |
| `C31` | Electrónica y Automatización Industrial | `electronica-y-automatizacion-industrial` | Téc. / 3 | 0 – 1000 | `industry-workshop` | `R, I` | B4 |
| `C32` | Mecatrónica Automotriz | `mecatronica-automotriz` | Téc. / 3 | 0 – 1100 | `industry-workshop` | `R, I` | B4 |
| `C33` | Electricidad Industrial | `electricidad-industrial` | Téc. / 3 | 0 – 900 | `industry-workshop` | `R, C` | B4 |
| `C34` | Enfermería Técnica | `enfermeria-tecnica` | Téc. / 3 | 0 – 700 | `health-botanical` | `S, R` | B4 |
| `C35` | Gastronomía | `gastronomia` | Téc. / 3 | 0 – 1500 | `hospitality-sunlit` | `A, R, E` | B4 |
| `C36` | Administración de Empresas (técnica) | `administracion-de-empresas-tecnica` | Téc. / 3 | 0 – 800 | `business-editorial` | `E, C` | B4 |
| `C37` | Contabilidad (técnica) | `contabilidad-tecnica` | Téc. / 3 | 0 – 700 | `business-editorial` | `C, E` | B4 |
| `C38` | Logística y Operaciones | `logistica-y-operaciones` | Téc. / 3 | 0 – 900 | `business-editorial` | `C, E, R` | B4 |
| `C39` | Marketing Digital y Publicidad | `marketing-digital-y-publicidad` | Téc. / 3 | 350 – 1100 | `creative-collage` | `A, E` | B4 |
| `C40` | Turismo y Hotelería | `turismo-y-hoteleria` | Téc. / 3 | 0 – 900 | `hospitality-sunlit` | `S, E` | B4 |

---

## 6. Plan de Implementación por Etapas (Etapas 1 a 5)

### Etapa 1 — Pipeline Paralelo de Contenido y Assets (4 × 10)

Cada integrante trabaja únicamente sobre su archivo `src/data/editorial/bloque-N.ts` y sus 10 carpetas en `public/assets/carreras/[slug]/`, utilizando exactamente los prompts y guiones base generados en [`docs/guia-produccion-assets.md`](./docs/guia-produccion-assets.md):

1. **Refinamiento editorial (`bloque-1..4.ts`):**
   - Revisar y ajustar `resumenSimple`, `unDiaEnLaVida`, `temasClaveSimple`, `guionResumenSol` y `guionDiaSol`.
   - Si se ajustan `promptAtmosphere` o `paperMotifs`, re-ejecutar `npm run build:prompts`.
2. **Producción visual papercraft (`4 × 40 = 160 WebP`):**
   - Generar `card.webp`, `escena-dia.webp`, `escena-estudio.webp` y `escena-familia.webp` por cada slug.
   - Exportar en `16:9` (`1280x720`), `.webp`, peso **`<= 150 KB`** estricto, sin texto incrustado.
3. **Producción de voz SOL (`2 × 40 = 80 MP3`):**
   - Grabar/generar `audio-resumen.mp3` (12–15 s) y `audio-dia.mp3` (15–20 s) estáticos en `.mp3`.
4. **Control de calidad (Director de Arte):**
   - Revisión cruzada de consistencia de luz cenital, textura papel y diferenciación cromática entre carreras.
   - Ejecutar `npm run verify:assets` (debe reportar `240/240 archivos válidos` con código de salida `0`).

---

### Etapa 2 — Motor Vocacional Híbrido e IA (`src/domain/vocational` + `src/ai`)

#### 2.1 Pre-scoring Determinista (`src/domain/vocational/scoring.ts`)
Función pura `scoreCarreras(signals, carreras)` que asigna `0–100` puntos por carrera:
- **RIASEC (`0–50 pts`):** coincidencia ponderada entre el perfil RIASEC inferido de la conversación (pesos `3 / 2 / 1`) y `carrera.riasecCodes`.
- **Rendimiento escolar (`0–20 pts`):** promedio ponderado de notas peruanas (`AD=1.0`, `A=0.8`, `B=0.55`, `C=0.3`) sobre `carrera.cursosRelacionados` (suave, nunca punitivo).
- **Realidad económica y duración (`0–30 pts`):**
  - Presupuesto mensual `B` frente a `[pensionMinSoles, pensionMaxSoles]`: `B >= max` (`18 pts`), `min <= B < max` (`15 pts`), `B < min && min === 0` (`14 pts` destacando opción pública/beca), `B < min && min > 0` (`2–6 pts`).
  - Duración: premia `<= 3 años` si busca inserción rápida, `>= 5 años` si busca universidad, o diversidad si duda.

#### 2.2 Esquemas Zod y Tools (`src/ai/schemas.ts`)
```ts
import { z } from 'zod';
import { CARRERA_SLUGS } from '@/data/carreras.generated';

const CarreraSlugEnum = z.enum(CARRERA_SLUGS as [string, ...string[]]);

export const ChatRequestSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('discovery'),
    messages: z.array(z.any()).min(1).max(20),
    activeProfileId: z.string().optional(),
  }),
  z.object({
    mode: z.literal('career_qa'),
    activeCarreraId: z.string().regex(/^C(0[1-9]|[1-3][0-9]|40)$/),
    messages: z.array(z.any()).min(1).max(20),
  }),
]);

export const PresentarPreguntaSchema = z.object({
  numeroPregunta: z.number().int().min(1).max(6),
  pregunta: z.string().max(180),
  opcionesRapidas: z.array(z.string().max(48)).min(3).max(4),
  esRestriccionPractica: z.boolean(),
});

export const EmitirRecomendacionesSchema = z.object({
  resumenHallazgos: z.string().max(360),
  invitacionFamilia: z.string().max(220),
  recomendaciones: z
    .array(
      z.object({
        slug: CarreraSlugEnum,
        etiquetaAfinidad: z.enum([
          'Afinidad muy alta',
          'Buen equilibrio práctico',
          'Alternativa a explorar',
        ]),
        porQueEncaja: z.string().max(220),
      })
    )
    .length(3)
    .refine((items) => new Set(items.map((i) => i.slug)).size === 3, {
      message: 'Debe recomendar exactamente 3 carreras diferentes.',
    }),
});
```

#### 2.3 Route Handler (`src/app/api/chat/route.ts`)
- **Modo `discovery`:** Configura Gemini 2.5 Flash (`@ai-sdk/google`) para realizar hasta **5 preguntas situacionales breves** (invocando `presentarPregunta` con 3–4 chips rápidos) + **1 pregunta de restricción práctica** (duración y presupuesto/opción pública). Luego invoca `emitirRecomendaciones` eligiendo 3 slugs del Top 8 pre-calculado y manteniendo diversidad universitaria/técnica cuando aplique.
- **Modo `career_qa`:** Inyecta **únicamente** la fila completa de `activeCarreraId` en el System Prompt para responder dudas puntuales sin alucinar cifras ni requerir un tool call intermedio.
- **Reglas éticas obligatorias en prompt:** Prohibido emitir porcentajes (`"100% ideal"`) o mandatos imperativos; todo cierre debe invitar a comparar y conversar en familia.

---

### Etapa 3 — Interfaz de 3 Estados, Tematización Dinámica y Audio SOL (`src/features/worky`)

#### 3.1 Máquina de Estados (`src/features/worky/state/use-worky-session.ts`)
```ts
export type WorkyPhase = 'chat' | 'opciones' | 'recorrido';
export type TourTab = 'dia' | 'estudio' | 'familia';

export interface WorkySessionState {
  phase: WorkyPhase;
  activeProfileId: string | null;
  recommendationPayload: EmitirRecomendacionesPayload | null;
  selectedSlug: string | null;
  activeTab: TourTab;
  isMiniChatOpen: boolean;
  audioMuted: boolean;
  audioStatus: 'idle' | 'playing' | 'paused' | 'blocked';
  isFallbackMode: boolean;
}
```

#### 3.2 Vistas y Transiciones Framer Motion
1. **Estado 1 (`phase: 'chat'`) — Chat Centralizado:**
   - Barra superior discreta (`TopControlBar`) con selector de los 10 perfiles (`P01`–`P10` con edad, ciudad, presupuesto y preocupación) y botones *"Simular paso a paso"* y *"Ver resultado directo"*.
   - Historial conversacional en español, chips de respuesta rápida (`QuickReplyChips`) bajo la última pregunta e input libre.
2. **Estado 2 (`phase: 'opciones'`) — Minimización + 3 Tarjetas Papercraft:**
   - `layoutId="worky-chat-container"` encoge el chat hacia la esquina inferior derecha.
   - 3 tarjetas papercraft con elevación en hover mostrando `card.webp`, acento cromático propio (`visualTheme.accent`), tipo, duración, pensión formateada y `porQueEncaja`. Cierre inferior con `invitacionFamilia`.
3. **Estado 3 (`phase: 'recorrido'`) — Escena Expandida Tematizada + Voz SOL:**
   - `WorkyWorkspace` aplica `resolveCareerThemeCssVars(carrera.visualTheme)` en el contenedor raíz para transformar fondo, bordes y botones al tema único de la carrera seleccionada.
   - Header con **"Volver a mis 3 opciones"** y control visible **"Silenciar / Reproducir voz"** (`SolAudioPlayer` ligado al gesto de clic del usuario).
   - 3 pestañas/hotspots:
     - **Un día cualquiera:** `escena-dia.webp` + `audio-dia.mp3` + hitos diarios.
     - **Qué vas a estudiar:** `escena-estudio.webp` + tarjetas `temasClaveSimple`.
     - **Datos para ti y tu familia:** `escena-familia.webp` + ficha estructurada con duración, pensión legible, requisitos (resaltando gastos extra) y salidas laborales del CSV.
   - **Mini-chat contextual** flotante abajo a la derecha con `preguntasSugeridasMiniChat` conectado a `mode: 'career_qa'`.

---

### Etapa 4 — Integración, Pruebas y Plan B Offline

1. **Suite de pruebas del motor (`src/domain/vocational/scoring.test.ts`):**
   - Validar `P01`–`P10` comprobando coherencia con presupuesto y notas (`P01` Tech S/ 800, `P06` Automotriz/Industria S/ 400 con nota `C` en Comunicación, `P09` Puno S/ 300 opción pública/beca).
2. **Auditoría final de rutas y pesos:**
   - `npm run verify:assets` (sin flags) debe pasar con `240/240` archivos válidos.
3. **Plan B Offline (`src/data/fallback-demos.ts`):**
   - Respuestas pre-calculadas válidas para `P01`, `P02`, `P03`, `P06` y `P09` + Q&A pre-cargado de mini-chat.
   - Activable mediante `Ctrl+Shift+Alt+W` o doble clic discreto en el logo de Worky para correr toda la coreografía sin internet ni cuota de API.

---

### Etapa 5 — Despliegue en Vercel y Coreografía de Demo (3–5 min)

- Verificar `GOOGLE_GENERATIVE_AI_API_KEY` en Vercel (Production y Preview) y probar en incógnito a `1280x720` y `1920x1080`.
- **Coreografía sugerida:** Seleccionar **`P01`** (16 años, Lima, S/ 800, duda entre técnica corta vs universitaria cara) → responder con chips rápidos → transición al canvas minimizado con 3 tarjetas de temáticas distintas → expandir una carrera mostrando el cambio de atmósfera visual + 10 s de audio SOL → mostrar *Datos para ti y tu familia* → hacer 1 pregunta en el mini-chat → volver a comparar las 3 opciones.

---

## 7. Matriz de Responsabilidades por Integrante

| Rol | Etapa 1 (4 × 10 en paralelo) | Etapas 2–3 (Código en paralelo) | Etapas 4–5 (Cierre y Demo) |
|---|---|---|---|
| **Dev 1 — Frontend & Animación** | `bloque-1.ts` (`C01–C10`) + 40 WebP + 20 MP3 | `WorkyWorkspace`, `layoutId`, `OptionsCanvas`, `CareerTourCanvas` tematizado, `SolAudioPlayer` | Pruebas responsive, proyector e incógnito |
| **Dev 2 — IA & Backend** | `bloque-2.ts` (`C11–C20`) + 40 WebP + 20 MP3 | `scoring.ts`, `src/ai/*`, `/api/chat/route.ts`, `fallback-demos.ts` | Tuning de prompt, pruebas de cuota y Plan B |
| **Dev 3 — Datos & QA** | `bloque-3.ts` (`C21–C30`) + 40 WebP + 20 MP3 | `scoring.test.ts` (`P01–P10`), ajustes de `carreras.ts` y `verify-assets.ts` | Auditoría `240/240` y pruebas E2E |
| **Dev 4 — Arte, Voz SOL & UX** | `bloque-4.ts` (`C31–C40`) + 40 WebP + 20 MP3 + **Auditoría visual de 40 carpetas** | `TopControlBar`, `QuickReplyChips`, ornamentos SVG papercraft por preset | Guion y ensayo cronometrado (3–5 min) |

---

## 8. Comandos de Verificación del Proyecto

```bash
# Regenerar tipos desde los CSV y validar compilación estricta
npm run sync:data && npm run typecheck

# Regenerar guía de prompts papercraft y guiones SOL si cambia editorial/themes
npm run build:prompts

# Ejecutar pruebas unitarias (contratos + motor vocacional)
npm test

# Auditar 240 archivos (4 WebP <= 150 KB + 2 MP3 por carrera)
npm run verify:assets

# Compilación de producción Next.js
npm run build
```
