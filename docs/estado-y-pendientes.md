# Estado de Avances en `main` y Pendientes de Refinamiento (Worky)

> Consolidación de ramas (`backend/api-chat`, `frontend`, `feat/frontend-recorrido-scroll`) sobre `main` (`a3c98fe`).

## 1. Avances Ya Consolidados en `main`

### Arquitectura y Contrato de Datos
- **Catálogo 40/40 (`C01`–`C40`) y Perfiles Ficticios (`P01`–`P10`):** sincronizados desde CSV (`manantial-carreras.csv` y `manantial-perfiles.csv`) con módulos editoriales (`src/data/editorial/bloque-1.ts`..`bloque-4.ts`) y scripts `sync:data`, `build:prompts`, `verify:assets`, `eval:agent`.
- **Backend `/api/chat` con Agente y Barreras:** `POST /api/chat` (`discovery` y `career_qa`) y `GET /api/chat` con validación estricta en `zod`, pre-scoring determinista, cliente Ollama (`src/ai/llm.ts`), guardas de cifras/pensión/sueldos y respaldo inteligente offline.

### Experiencia Inmersiva Frontend (`Worky V6`)
- **40 Carreras con Mundo Visual Propio:** todas las carreras abren el recorrido completo (`src/features/worky/lib/career-worlds.ts`), especificadas en [`docs/branding-40-carreras.md`](./branding-40-carreras.md).
- **8 Disposiciones Estructurales (`data-disposition`):** `split-showcase`, `poster-atelier`, `folio-editorial`, `clinic-glass`, `cad-telemetry`, `soc-terminal`, `ledger-journal` y `field-craft`.
- **Stickers Die-Cut Contrastados:** calcomanías bitácora dispersas en las 5 bandas (`hero`, `calm`, `story`, `study`, `close`) con tokens `--world-sticker-ink` / `--world-sticker-fill` validados `>= 4.5:1`.
- **Animaciones ASCII (`ascii-magic-art`) y Puntero Hero:** 6 escenas ASCII curadas por carrera (`hero`, 3 momentos diarios, `estudio`, `familia`), efectos de puntero en hero, títulos de pasos sin duplicación (`Primer momento`, `En acción`, `Cierre`) y narrador Worky al clic.
- **Pilotos con Escenas Propias:** `C04`, `C12`, `C21`, `C28`, `C32` cuentan con `.webp` dedicados (y `C28` cuenta con ambos `.mp3` de voz SOL).
- **Calidad Verificada:** `212` tests en verde, contraste WCAG `>= 4.5:1` verificado en 40/40 carreras, typecheck limpio y build Next.js exitoso.

---

## 2. Cambios Pendientes y Siguientes Pasos Prioritarios

### Pendientes Visuales y de Contenido Estético
1. **Imágenes mejor detalladas que sigan la estética oficial:** generar escenas WebP de alta calidad y coherencia visual (`1280x720`, `<= 150 KB`) para las 35 carreras restantes que hoy dependen principalmente del fallback ASCII.
2. **Mejor estética en las páginas por carreras:** elevar el acabado visual, ritmo editorial, microdetalles y composición de cada sección dentro del recorrido individual.
3. **Diferenciación tipográfica, de paleta y de estilo aún más marcada según carrera:** profundizar variaciones individuales dentro de cada familia para que cada profesión se sienta única de extremo a extremo.

### Integración Técnica Activa (Siguiente Fase vía OpenCode)
4. **Conexión completa Frontend ↔ Backend Ollama (`/api/chat`):** conectar `WorkyWorkspace` (`discovery` y warmup de estado) y el mini-chat contextual `career_qa` dentro de `CareerJourney` al modelo Ollama local.
5. **Generación masiva de audios SOL (`api.buildsol.ai`):** sintetizar los `.mp3` (`audio-resumen.mp3` y `audio-dia.mp3`) para las 26 carreras recomendadas por los perfiles ficticios `P01`–`P10` (`50` audios faltantes).
