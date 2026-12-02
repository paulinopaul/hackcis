# Worky — orientador vocacional con IA

Prototipo del equipo **IASTAMOS** para la Hack[CIS] UNI 2026 (track IA & Educación). Worky conversa con estudiantes de 15 a 17 años, identifica sus intereses y fortalezas, y recomienda **3 caminos** (carreras o programas técnicos) con requisitos, duración, pensión de referencia y salidas laborales, explicados en lenguaje sencillo para el estudiante y su familia.

> **La herramienta orienta, no decide por el estudiante.**

Datos: `manantial-carreras.csv` (40 carreras) y `manantial-perfiles.csv` (10 perfiles **ficticios**). No usamos datos reales de menores.

## Frontend de Worky

La demo web vive en `main`. Usa Next.js, React, TypeScript y Framer Motion. La ilustración papercraft acompaña el recorrido desde la portada hasta los escenarios interactivos.

```bash
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). La demo visual funciona con el catálogo local y presenta rutas de muestra identificadas como tales. Los requisitos de Ollama que aparecen más abajo corresponden a la ejecución del agente.

- **Conversar** guía al estudiante por cuatro preguntas y ofrece perfiles ficticios para la demo.
- **Explorar** reúne 40 carreras y programas en ocho islas. Las fichas incluyen escenarios navegables con hotspots, datos del catálogo y actividades ilustrativas en carreras seleccionadas.
- **Resultados y Mi ruta** permiten comparar opciones, guardar favoritas y consultar el progreso de la exploración.
- **Familias** ofrece una comparación separada a partir de opciones del catálogo y de lo que el estudiante elija compartir. Las respuestas del chat se mantienen en la pestaña y solo se guardan localmente los identificadores de favoritas.

La interfaz incluye navegación inferior y panel de islas en móvil, control de pausa y soporte para la preferencia de movimiento reducido del sistema. El recorrido principal vive en [WorkyWorkspace.tsx](src/features/worky/components/WorkyWorkspace.tsx), y los recursos visuales están en [public/assets/worky-v6](public/assets/worky-v6).

Para continuar el desarrollo, consulta la [guía de mantenimiento del frontend](docs/frontend.md). Incluye el mapa del código, las instrucciones para añadir escenarios y hotspots, y el estado de la integración con el agente.

### Capturas de la demo

| Inicio | Mapa vocacional |
| --- | --- |
| ![Portada de Worky con su mascota](docs/capturas/inicio.png) | ![Mapa de áreas profesionales](docs/capturas/mapa.png) |

| Conversación | Resultados |
| --- | --- |
| ![Preguntas del recorrido vocacional](docs/capturas/chat.png) | ![Tarjetas de las rutas de muestra](docs/capturas/resultados.png) |

| Escenario profesional | Familias |
| --- | --- |
| ![Escenario de Ingeniería de Sistemas con puntos interactivos](docs/capturas/escenario.png) | ![Vista de orientación familiar](docs/capturas/familias.png) |

---

## Cómo ejecutarlo

Requisitos: Node.js 22 o superior y [Ollama](https://ollama.com) (gratis, corre en tu máquina).

```bash
npm ci
ollama pull qwen2.5:3b          # ~1.9 GB, una sola vez
cp .env.example .env.local      # en PowerShell: Copy-Item .env.example .env.local
npm run generate:audio:sol      # audios SOL de las 26 carreras recomendadas
npm run dev                     # http://localhost:3000
```

`.env.local` ya apunta a `http://127.0.0.1:11434` con `OLLAMA_MODEL=qwen2.5:3b`. Si prefieres el modelo grande instalado en el equipo, cambia el valor a `qwen3.8:latest`.

Antes de una demo, precalienta el modelo para evitar el arranque en frío:

```bash
curl "http://localhost:3000/api/chat?warmup=1"
# → {"provider":"ollama","model":"qwen2.5:3b","ollamaDisponible":true,"modeloInstalado":true,"modeloCargado":true}
```

**Sin GPU o sin Ollama** el chat igual funciona: responde el respaldo (ver abajo). Para forzarlo: `WORKY_AI_PROVIDER=fallback`. Para desarrollar el frontend con respuestas fijas: `WORKY_AI_PROVIDER=mock`.

### Recorrido visual piloto

Entra a **Explorar → Tecnología → Redes y Computación en la Nube**. La carrera se abre como una página completa: portada del mundo de nubes, qué hace esa persona, un día real en tres momentos, qué aprenderás e información para la familia. Worky flota a un costado, cambia de color según la familia de carreras y es quien narra: el audio SOL se activa con «Escuchar» y el mismo texto se puede leer en pantalla. Con «Pausar efectos» o movimiento reducido se ve todo sin animación. Las demás carreras conservan el recorrido de V6.

El mundo visual de cada familia de carreras (fondo, borde, tipografía y tinte de la mascota) vive en [`src/features/worky/lib/career-worlds.ts`](src/features/worky/lib/career-worlds.ts).

### Probar la API a mano (PowerShell)

```powershell
$body = '{"mode":"discovery","activeProfileId":"P01","resultadoDirecto":true,"messages":[{"role":"user","content":"Hola"}]}'
Invoke-RestMethod -Uri http://localhost:3000/api/chat -Method Post -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 6
```

### Comandos

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas (contrato, agente con LLM falso, guardas, respaldo, ruta). No necesita Ollama. |
| `npm run typecheck` / `npm run build` | Tipos y compilación de producción. |
| `npm run eval:agent` | Conversa con los 10 perfiles contra el modelo real y mide latencias → `docs/evaluacion-agente.md`. |
| `npm run generate:audio:sol` | Genera con BuildSOL los MP3 de narración de las 26 carreras recomendadas. Acepta `--ids=`, `--profiles=`, `--force` y `--dry-run`. |
| `npm run build:fallback` | Precalcula respuestas del agente para el respaldo → `src/ai/fallback-demos.generated.ts`. |

### Variables de entorno

| Variable | Por defecto | Uso |
|---|---|---|
| `WORKY_AI_PROVIDER` | `ollama` | `ollama` (agente + respaldo), `fallback` (sin modelo) o `mock` (respuestas fijas). |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Dónde corre Ollama. |
| `OLLAMA_MODEL` | `qwen2.5:3b` | Modelo local (`qwen3.8:latest` es la alternativa grande ya instalada). |
| `WORKY_AI_TIMEOUT_MS` | `25000` | Tiempo máximo del agente antes de usar el respaldo. |

El chat y las recomendaciones corren 100 % en tu equipo con Ollama: nada del estudiante sale a servicios externos. La única llamada externa es la generación **manual** de audios con BuildSOL (`npm run generate:audio:sol`), que lee `SOL_API_KEY` del entorno o de `./SOL_API_KEY`.

### Audios de narración (BuildSOL)

`npm run generate:audio:sol` recorre las recomendaciones de los 10 perfiles ficticios, obtiene las 26 carreras únicas y sintetiza `guionResumenSol` → `public/assets/carreras/<slug>/audio-resumen.mp3` y `guionDiaSol` → `audio-dia.mp3` con `POST https://api.buildsol.ai/v1/text-to-speech` (la ruta documentada; `/v1/speech` no existe). Omite los MP3 existentes salvo que uses `--force` y valida el encabezado MP3 antes de guardar. La cuenta de BuildSOL necesita caracteres de voz disponibles para el lote completo (~9 600 para las 26 carreras). La clave nunca se imprime.

---

## Qué hace el agente

Worky no es una sola llamada que redacta texto: es un **agente con herramientas**. El modelo decide qué herramienta usar; el código ejecuta cada herramienta de forma determinista y valida todo con `zod`.

```mermaid
flowchart LR
    U[Estudiante] -->|POST /api/chat| R[Route Handler<br/>valida con zod]
    R --> S{Fase<br/>decidida por el servidor}
    S --> A[Agente qwen2.5:3b]
    A -->|hacer_pregunta| Q[Pregunta + 3-4 opciones]
    A -->|puntuar_carreras| P[Pre-scoring determinista<br/>sobre las 40 carreras del CSV]
    P --> A
    A -->|consultar_ficha_carrera| F[Ficha oficial del CSV]
    F --> A
    A -->|emitir_recomendaciones| V{¿Válido?<br/>zod + cifras del CSV}
    V -->|no: error al modelo| A
    V -->|sí| OUT[3 recomendaciones + fichas CSV]
    A -. falla / timeout .-> FB[Respaldo precalculado<br/>o determinista]
```

### Herramientas

| Herramienta | Modo | Qué hace |
|---|---|---|
| `hacer_pregunta` | discovery | Una pregunta situacional con 3–4 opciones rápidas. Rechaza preguntas repetidas y exige la restricción práctica (años de estudio, pensión o beca). |
| `puntuar_carreras` | discovery | El modelo traduce lo que dijo el estudiante al **vocabulario exacto de intereses del CSV** (49 términos, validados con `z.enum`). El código puntúa las 40 carreras (intereses + RIASEC + notas + presupuesto + duración) y devuelve las 8 mejores. Las notas y el presupuesto del perfil ficticio mandan sobre lo que diga el modelo. |
| `consultar_ficha_carrera` | ambos | Devuelve la ficha oficial (CSV + contenido editorial) de una carrera; en el mini-chat sirve para comparar con otra carrera. |
| `emitir_recomendaciones` | discovery | Entrega 3 carreras **distintas** y **solo** entre las candidatas de `puntuar_carreras`, con explicación sencilla e invitación a conversar en familia. |
| `responder_estudiante` | career_qa | Respuesta final del mini-chat sobre la carrera activa. |
| `responder_sin_datos_de_ingresos` | career_qa | Para preguntas sobre sueldos o ingresos: el código devuelve un texto fijo (no tenemos ese dato). |

### Cómo evitamos que invente

1. **Las cifras salen solo del CSV.** La respuesta trae `fichas` (duración, pensión, requisitos, salidas) construidas desde el CSV, nunca por el modelo. En las recomendaciones, si el modelo escribe una cifra que no está en las fichas que consultó (o que no dijo el propio estudiante, como su presupuesto), la herramienta la rechaza y el modelo debe reescribir (`src/ai/guards.ts`).
   - **En el mini-chat el modelo no escribe cifras: las escribe el código.** Al final de la respuesta se agrega "Según la ficha oficial:" con una línea por carrera consultada (`Nombre: N años; pensión (lo que se paga por estudiar): …`). Así una comparación nunca atribuye la pensión de una carrera a otra. Si el modelo insiste en escribir cifras, el código quita esas frases (autocorrección) en vez de gastar más intentos.
2. **Sin porcentajes ni órdenes** ("debes estudiar…").
3. **Pensión ≠ sueldo (no tenemos datos de sueldos)** — tres capas en `src/ai/sueldos.ts`:
   - **Capa 1, la pensión siempre como pago:** toda frase que la menciona dice que es "lo que se paga por estudiar". El respaldo usa una sola función (`describirPension`); al modelo se le rechaza el texto si no lo aclara, o si habla de sueldos, de "ganar"/"cobrar" con cifras o promete ingresos ("puedes vivir bien").
   - **Capa 2, herramienta `responder_sin_datos_de_ingresos`:** el modelo la elige cuando entiende que la pregunta es sobre ingresos, aunque la frase sea nueva ("¿me va a alcanzar para mantener a mi familia?"), y el código devuelve el texto fijo. El código la rechaza si la pregunta es sobre el costo de estudiar ("¿cuánto cobran de pensión?") o no tiene ninguna señal de dinero.
   - **Capa 3, detector como primer filtro:** frases conocidas ("¿cuánto cobra un programador?", "¿es bien pagado?") y errores de tipeo ("cuanto gna") responden el texto fijo sin llamar al modelo, en todos los modos.
4. **Slugs validados**: no puede recomendar carreras que no existen ni repetirlas.
5. **El servidor controla las fases**: al inicio solo puede preguntar; tras 6 preguntas (o "ver resultado directo") solo puede recomendar.
6. **Validación final**: ninguna respuesta sale de `/api/chat` sin cumplir `ChatResponseSchema`.

Límite conocido: un modelo de 4B a veces agrega frases generales que no están en la ficha. El prompt le exige decir "la ficha no lo indica" y el guarda bloquea cifras inventadas, pero no puede verificar afirmaciones cualitativas.

### Respaldo para la demo

Si Ollama no responde, se pasa del tiempo o el agente no termina en sus pasos, `/api/chat` responde igual (`meta.source = "fallback"`):

- **Precalculado**: recomendaciones del agente para P01–P10 y respuestas a las 80 preguntas sugeridas del mini-chat (`npm run build:fallback`).
- **Determinista**: pre-scoring + plantillas con datos del CSV para cualquier otro caso.

### ¿Por qué un modelo local (Ollama) y no Gemini?

Verificado el 1/12/2026:

- Los [términos adicionales de Gemini API](https://ai.google.dev/gemini-api/terms) (vigentes desde el 23/03/2026) prohíben usar la API en apps "directed towards or likely to be accessed by individuals under the age of 18". Nuestros usuarios tienen 15–17 años.
- En el plan gratuito, Google usa el contenido enviado para mejorar sus productos y puede revisarlo una persona.
- `gemini-2.5-flash` (el modelo del plan original) se apagó el 1/12/2026 ([deprecations](https://ai.google.dev/gemini-api/docs/deprecations)).

Con Ollama + un modelo local como `qwen2.5:3b`, el prototipo es **gratis**, funciona **sin internet** y **los datos del estudiante no salen de la computadora**. El modelo por defecto entra en una GPU de 4–8 GB; `qwen3.8:latest` queda como alternativa si el equipo tiene más memoria.

### Latencias medidas (RTX 5060 Laptop, `qwen3.5:4b`; medición histórica)

Ver el detalle en [`docs/evaluacion-agente.md`](docs/evaluacion-agente.md).

| Turno | Mediana | p90 |
|---|---|---|
| Pregunta (discovery) | ~1.7 s | ~3.0 s |
| Recomendación final (2–3 herramientas) | ~6.2 s | ~6.8 s |
| Mini-chat (career_qa) | ~1.8 s | ~3.5 s |
| Pregunta de ingresos atrapada por el detector | ~0 s | — |
| Pregunta de ingresos decidida por el modelo (herramienta) | ~1 s | — |

En las evaluaciones el agente cae al respaldo alrededor de 1 de cada 55 turnos, y la respuesta igual es válida.

---

## Contrato de `/api/chat`

Definido en [`src/ai/schemas.ts`](src/ai/schemas.ts).

**Petición** (`POST`):

```jsonc
// Descubrimiento
{ "mode": "discovery", "messages": [{ "role": "user", "content": "Hola" }],
  "activeProfileId": "P01",        // opcional, perfil ficticio
  "resultadoDirecto": false }      // opcional, salta las preguntas
// Mini-chat de una carrera
{ "mode": "career_qa", "activeCarreraId": "C27", "messages": [...] }
```

**Respuesta** (siempre incluye `aviso` y `meta`):

| `type` | Contenido |
|---|---|
| `pregunta` | `pregunta: { numeroPregunta, pregunta, opcionesRapidas[3-4], esRestriccionPractica }` |
| `recomendaciones` | `recomendaciones: { resumenHallazgos, invitacionFamilia, recomendaciones[3] }` + `fichas[3]` del CSV |
| `respuesta_carrera` | `respuesta: { texto, invitacionFamilia? }` + `ficha` del CSV |

`meta = { source: "model" | "fallback" | "mock", model, latencyMs, toolCalls[], fallbackReason? }`. Errores de validación → `400` con `{ type: "error", error: { code, message, issues } }`.

`GET /api/chat` devuelve el estado del modelo; `GET /api/chat?warmup=1` además lo carga.

---

## Estructura del backend de IA

```text
src/ai/
├── schemas.ts                  Contrato zod de /api/chat
├── worky-service.ts            Elige proveedor (ollama | fallback | mock), timeout y respaldo
├── agent.ts                    Bucle del agente (tool calling)
├── agent-service.ts            Modos discovery y career_qa, fases y herramientas por fase
├── tools.ts                    Herramientas: definición, validación zod y ejecución
├── prompts.ts                  System prompts
├── llm.ts                      Cliente de Ollama (fetch, sin librerías extra)
├── guards.ts                   Rechaza cifras fuera del CSV, porcentajes y órdenes
├── fichas.ts                   Fichas de carrera desde el CSV
├── senales.ts                  Vocabulario de intereses del CSV y perfil → señales
├── scoring-provisional.ts      ⚠️ Pre-scoring PROVISIONAL (ver nota)
├── fallback-service.ts         Respaldo precalculado + determinista
├── fallback-demos.generated.ts Respuestas precalculadas (npm run build:fallback)
└── mock-service.ts             Respuestas fijas para el frontend
```

> ⚠️ **`scoring-provisional.ts`** es temporal. El pre-scoring oficial es `src/domain/vocational/scoring.ts` (rol Datos y lógica) con la firma `scoreCarreras(signals: ScoringSignals, carreras: readonly Carrera[]): CarreraScore[]`. Cuando exista, se cambia el import en `tools.ts` y `fallback-service.ts`.

## Licencia

[MIT](LICENSE) © 2026 Equipo IASTAMOS.
