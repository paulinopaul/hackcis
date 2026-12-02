/**
 * Herramientas del agente Worky.
 *
 * Cada herramienta tiene:
 *   - definition: el JSON Schema que ve el modelo (formato Ollama/OpenAI).
 *   - input: el esquema zod con el que validamos lo que el modelo envía.
 *   - run(): código determinista. Si devuelve { ok: false }, el error vuelve
 *     al modelo para que se corrija en el siguiente paso.
 *   - terminal: si es true y sale bien, termina el turno del agente.
 */
import { z } from 'zod';
import { CARRERAS } from '@/data/carreras';
import { CARRERA_SLUGS } from '@/data/carreras.generated';
import type { PerfilEstudiante, RiasecCode } from '@/domain/vocational/types';
import { buscarCarreraPorTexto, etiquetaPension, fichaBySlug, lineaDatosOficiales, toFicha } from './fichas';
import { cifrasPermitidas, revisarTexto, revisarTextoParaEstudiante, tieneCifras } from './guards';
import type { LlmToolDefinition } from './llm';
import {
  EmitirRecomendacionesSchema,
  MAX_PREGUNTAS_DISCOVERY,
  RespuestaCarreraSchema,
  type EmitirRecomendacionesOutput,
  type FichaCarrera,
  type PresentarPreguntaPayload,
  type RespuestaCarreraPayload,
} from './schemas';
// ⚠️ Provisional hasta que exista src/domain/vocational/scoring.ts (rol Datos y lógica).
import { scoreCarreras, type CarreraScore, type ScoringSignals } from './scoring-provisional';
import { INTERESES_CSV } from './senales';
import { esPreguntaDeCosto, esPreguntaDeSueldo, RESPUESTA_SIN_SUELDO, tieneSenalDeDinero } from './sueldos';

export const TOP_N_CANDIDATAS = 8;

/** Detecta si un texto pregunta por tiempo de estudio, dinero o beca. */
export const RESTRICCION_RE = /presupuest|pensi[oó]n|beca|p[uú]blica|cu[aá]nto tiempo|a[nñ]os|corta|larga|pagar|costo|dinero/i;

export interface AgentContext {
  perfil?: PerfilEstudiante;
  preguntasHechas: number;
  /** Preguntas que el agente ya hizo (para no repetirlas). */
  preguntasPrevias?: string[];
  /** Si es true, la próxima pregunta debe ser la restricción práctica. */
  debeSerRestriccion?: boolean;
  /** Intereses situacionales y perfil RIASEC acumulados de las respuestas del estudiante. */
  interesesConversacion?: string[];
  riasecConversacion?: Partial<Record<RiasecCode, number>>;
  /** Si el estudiante mencionó explícitamente interés en programación o tecnología. */
  pideTecnologia?: boolean;
  /** Candidatas devueltas por puntuar_carreras en este turno. */
  candidatas?: CarreraScore[];
  /** Fichas CSV que el agente ya leyó en este turno (habilitan sus cifras). */
  fichasConsultadas: Map<string, FichaCarrera>;
  activeCarreraSlug?: string;
  /** Última pregunta del estudiante (mini-chat). */
  ultimaPregunta?: string;
  /** Veces que se le pidió al modelo reescribir sin cifras en este turno. */
  avisosCifras?: number;
  /** Cifras que escribió el propio estudiante en la conversación (por ejemplo, su presupuesto). */
  cifrasDelEstudiante?: Set<number>;
}

export type ToolResult<T> = { ok: true; value: T } | { ok: false; error: string };

export interface AgentTool<T = unknown> {
  name: string;
  terminal: boolean;
  definition: LlmToolDefinition;
  run(args: Record<string, unknown>, ctx: AgentContext): ToolResult<T>;
}

function zodErrors(error: z.ZodError): string {
  return error.issues.map((i) => `${i.path.join('.') || 'argumentos'}: ${i.message}`).join('; ');
}

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const INTERES_POR_NORMAL = new Map(INTERESES_CSV.map((i) => [normalizar(i), i]));

function palabras(texto: string): Set<string> {
  return new Set(normalizar(texto).split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 4));
}

/** Parecido entre dos preguntas (Jaccard de palabras de 4+ letras). */
export function parecido(a: string, b: string): number {
  const pa = palabras(a);
  const pb = palabras(b);
  if (pa.size === 0 || pb.size === 0) return 0;
  const comunes = [...pa].filter((w) => pb.has(w)).length;
  return comunes / (pa.size + pb.size - comunes);
}

function def(name: string, description: string, properties: Record<string, unknown>, required: string[]): LlmToolDefinition {
  return {
    type: 'function',
    function: { name, description, parameters: { type: 'object', properties, required } },
  };
}

// ---------------------------------------------------------------------------
// hacer_pregunta (terminal)
// ---------------------------------------------------------------------------

const HacerPreguntaInput = z.object({
  pregunta: z.string().trim().min(5).max(180),
  opcionesRapidas: z.array(z.string().trim().min(1).max(48)).min(3).max(4),
  esRestriccionPractica: z.boolean().default(false),
});

export const hacerPregunta: AgentTool<PresentarPreguntaPayload> = {
  name: 'hacer_pregunta',
  terminal: true,
  definition: def(
    'hacer_pregunta',
    'Hace UNA pregunta breve al estudiante, con 3 o 4 opciones rápidas para tocar.',
    {
      pregunta: { type: 'string', description: 'Pregunta corta y situacional (máx. 25 palabras).' },
      opcionesRapidas: {
        type: 'array',
        items: { type: 'string', description: 'Opción de máx. 5 palabras.' },
        minItems: 3,
        maxItems: 4,
      },
      esRestriccionPractica: {
        type: 'boolean',
        description: 'true si pregunta por tiempo de estudio, presupuesto o necesidad de opción pública/beca.',
      },
    },
    ['pregunta', 'opcionesRapidas', 'esRestriccionPractica']
  ),
  run(args, ctx) {
    const parsed = HacerPreguntaInput.safeParse(args);
    if (!parsed.success) return { ok: false, error: zodErrors(parsed.error) };
    if (ctx.preguntasHechas >= MAX_PREGUNTAS_DISCOVERY) {
      return { ok: false, error: 'Ya no puedes hacer más preguntas. Llama a puntuar_carreras y luego emitir_recomendaciones.' };
    }
    const problemas = revisarTexto(parsed.data.pregunta, new Set([3, 5]));
    if (!parsed.data.pregunta.includes('?')) problemas.push('Escribe la pregunta completa, con signos de interrogación.');
    if (parsed.data.esRestriccionPractica && !RESTRICCION_RE.test(parsed.data.pregunta)) {
      problemas.push('Marcaste esRestriccionPractica=true, pero la pregunta no habla de años de estudio, pensión o beca.');
    }
    if (problemas.length > 0) return { ok: false, error: problemas.join(' ') };
    if (ctx.debeSerRestriccion && !parsed.data.esRestriccionPractica) {
      return {
        ok: false,
        error:
          'Esta pregunta debe ser la restricción práctica: pregunta cuántos años quiere estudiar y si su familia puede pagar pensión o necesita opción pública/beca, con esRestriccionPractica=true.',
      };
    }
const SESGO_TECH_RE = /\bprogram\w*|\bvideojuego|\bsoftware\b|\bcodigo\b|\bcomputadora|\bapp\b/;

    const repetida = (ctx.preguntasPrevias ?? []).find((p) => parecido(p, parsed.data.pregunta) >= 0.5);
    if (repetida) {
      return {
        ok: false,
        error: `Ya preguntaste algo muy parecido ("${repetida}"). Cambia de tema: trabajo en equipo, imprevisto cotidiano, feria del barrio o ambiente de trabajo.`,
      };
    }
    if (!parsed.data.esRestriccionPractica && !ctx.pideTecnologia) {
      const opcionesTech = parsed.data.opcionesRapidas.filter((o) => SESGO_TECH_RE.test(normalizar(o))).length;
      if (SESGO_TECH_RE.test(normalizar(parsed.data.pregunta)) || opcionesTech >= 2) {
        return {
          ok: false,
          error:
            'No sesgues el dilema hacia programación ni computadoras: usa una escena cotidiana y reparte las opciones entre distintas dimensiones RIASEC (Realista, Investigador, Artístico, Social, Emprendedor, Convencional).',
        };
      }
    }
    return { ok: true, value: { numeroPregunta: ctx.preguntasHechas + 1, ...parsed.data } };
  },
};

// ---------------------------------------------------------------------------
// puntuar_carreras
// ---------------------------------------------------------------------------

const RiasecInput = z
  .object({ R: z.number(), I: z.number(), A: z.number(), S: z.number(), E: z.number(), C: z.number() })
  .partial();

const PuntuarInput = z.object({
  intereses: z.array(z.string()).min(1).max(10),
  riasec: RiasecInput.optional(),
  preferenciaDuracion: z.enum(['corta', 'larga', 'indiferente']).default('indiferente'),
  presupuestoMensualSoles: z.number().nonnegative().max(20000).optional(),
  soloPublicaOBeca: z.boolean().optional(),
});

export interface Candidata {
  slug: string;
  nombre: string;
  tipo: string;
  duracionAnios: number;
  pension: string;
  puntaje: number;
  interesesCoincidentes: string[];
  motivos: string[];
}

export const puntuarCarreras: AgentTool<{ candidatas: Candidata[]; interesesIgnorados: string[] }> = {
  name: 'puntuar_carreras',
  terminal: false,
  definition: def(
    'puntuar_carreras',
    'Calcula con reglas fijas qué carreras del catálogo encajan mejor y devuelve las 8 mejores con sus datos oficiales. Llámala antes de recomendar.',
    {
      intereses: {
        type: 'array',
        description: 'Intereses del estudiante traducidos a ESTA lista exacta.',
        items: { type: 'string', enum: INTERESES_CSV },
      },
      riasec: {
        type: 'object',
        description: 'Opcional. Peso 0-3 de cada tipo Holland: R realista, I investigador, A artístico, S social, E emprendedor, C convencional.',
        properties: Object.fromEntries(['R', 'I', 'A', 'S', 'E', 'C'].map((k) => [k, { type: 'integer', minimum: 0, maximum: 3 }])),
      },
      preferenciaDuracion: { type: 'string', enum: ['corta', 'larga', 'indiferente'] },
      presupuestoMensualSoles: { type: 'number', description: 'Solo si el estudiante lo dijo.' },
      soloPublicaOBeca: { type: 'boolean', description: 'true si solo puede estudiar en opción pública o con beca.' },
    },
    ['intereses', 'preferenciaDuracion']
  ),
  run(args, ctx) {
    const parsed = PuntuarInput.safeParse(args);
    if (!parsed.success) return { ok: false, error: zodErrors(parsed.error) };
    const input = parsed.data;

    const intereses: string[] = [];
    const interesesIgnorados: string[] = [];
    for (const raw of input.intereses) {
      const canon = INTERES_POR_NORMAL.get(normalizar(raw));
      if (canon) intereses.push(canon);
      else interesesIgnorados.push(raw);
    }
    if (intereses.length === 0 && (ctx.interesesConversacion?.length ?? 0) === 0) {
      return { ok: false, error: `Ningún interés está en la lista permitida: ${INTERESES_CSV.join(', ')}` };
    }

    const interesesCombinados = [...new Set([
      ...intereses,
      ...(ctx.interesesConversacion ?? []),
    ])];

    const riasecCombinado: Partial<Record<RiasecCode, number>> = {
      ...(ctx.riasecConversacion ?? {}),
    };
    if (input.riasec) {
      for (const [k, v] of Object.entries(input.riasec)) {
        const code = k as RiasecCode;
        const clamped = Math.max(0, Math.min(3, Math.round(v ?? 0)));
        if (clamped > (riasecCombinado[code] ?? 0)) {
          riasecCombinado[code] = clamped;
        }
      }
    }
    const riasec = Object.keys(riasecCombinado).length > 0 ? riasecCombinado : undefined;

    // Los hechos del perfil ficticio (notas, presupuesto) mandan sobre lo que diga el modelo.
    const signals: ScoringSignals = {
      intereses: interesesCombinados,
      riasec,
      notas: ctx.perfil?.notas,
      presupuestoMensualSoles: input.presupuestoMensualSoles ?? ctx.perfil?.presupuestoMensualSoles,
      preferenciaDuracion: input.preferenciaDuracion,
      soloPublicaOBeca: input.soloPublicaOBeca,
    };

    const top = scoreCarreras(signals, CARRERAS).slice(0, TOP_N_CANDIDATAS);
    ctx.candidatas = top;
    const candidatas = top.map((s) => {
      const ficha = fichaBySlug(s.slug);
      ctx.fichasConsultadas.set(ficha.slug, ficha);
      return {
        slug: s.slug,
        nombre: ficha.nombre,
        tipo: ficha.tipo,
        duracionAnios: ficha.duracionAnios,
        pension: etiquetaPension(ficha),
        puntaje: s.total,
        interesesCoincidentes: s.interesesCoincidentes,
        motivos: s.motivos,
      };
    });
    return { ok: true, value: { candidatas, interesesIgnorados } };
  },
};

// ---------------------------------------------------------------------------
// consultar_ficha_carrera
// ---------------------------------------------------------------------------

const ConsultarInput = z.object({ slug: z.string().trim().min(2) });

export const consultarFichaCarrera: AgentTool<Record<string, unknown>> = {
  name: 'consultar_ficha_carrera',
  terminal: false,
  definition: def(
    'consultar_ficha_carrera',
    'Lee la ficha oficial (CSV) de una carrera por nombre, ID o slug: tipo, duración, pensión, requisitos, gastos extra, cursos, temas clave, un día, intereses y salidas laborales.',
    {
      slug: {
        type: 'string',
        description: 'Nombre, nombre parcial, ID (ej. C11) o slug de la carrera. Mínimo 2 caracteres.',
      },
    },
    ['slug']
  ),
  run(args, ctx) {
    const parsed = ConsultarInput.safeParse(args);
    if (!parsed.success) return { ok: false, error: zodErrors(parsed.error) };
    const carrera = buscarCarreraPorTexto(parsed.data.slug);
    if (!carrera) {
      return {
        ok: false,
        error: `No encontré una carrera para "${parsed.data.slug}". Usa el nombre, el ID (C01–C40) o el slug; por ejemplo "Medicina Humana", "C11" o "medicina-humana".`,
      };
    }
    const ficha = toFicha(carrera);
    ctx.fichasConsultadas.set(ficha.id, ficha);
    return {
      ok: true,
      value: {
        ...ficha,
        pensionTexto: etiquetaPension(ficha),
        gastosExtra: ficha.gastosExtra ?? [],
        riasecCodes: carrera.riasecCodes,
        cursosRelacionados: carrera.cursosRelacionados,
        interesesAfines: carrera.interesesAfines,
        resumenSimple: carrera.resumenSimple,
        unDiaEnLaVida: carrera.unDiaEnLaVida,
        unDia: ficha.unDia ?? [],
        temasClave: carrera.temasClaveSimple.map((t) => t.titulo),
      },
    };
  },
};

// ---------------------------------------------------------------------------
// emitir_recomendaciones (terminal)
// ---------------------------------------------------------------------------

export const emitirRecomendaciones: AgentTool<EmitirRecomendacionesOutput> = {
  name: 'emitir_recomendaciones',
  terminal: true,
  definition: def(
    'emitir_recomendaciones',
    'Entrega 3 carreras DISTINTAS elegidas entre las candidatas de puntuar_carreras, explicando en lenguaje sencillo por qué encajan.',
    {
      resumenHallazgos: { type: 'string', description: 'Qué descubriste del estudiante (máx. 60 palabras).' },
      invitacionFamilia: { type: 'string', description: 'Invitación a comparar y conversar en familia (máx. 35 palabras).' },
      recomendaciones: {
        type: 'array',
        minItems: 3,
        maxItems: 3,
        items: {
          type: 'object',
          properties: {
            slug: { type: 'string', enum: CARRERA_SLUGS },
            etiquetaAfinidad: {
              type: 'string',
              enum: ['Afinidad muy alta', 'Buen equilibrio práctico', 'Alternativa a explorar'],
            },
            porQueEncaja: { type: 'string', description: '1-2 frases sencillas (máx. 35 palabras).' },
          },
          required: ['slug', 'etiquetaAfinidad', 'porQueEncaja'],
        },
      },
    },
    ['resumenHallazgos', 'invitacionFamilia', 'recomendaciones']
  ),
  run(args, ctx) {
    if (!ctx.candidatas) {
      return { ok: false, error: 'Primero llama a puntuar_carreras para obtener las candidatas.' };
    }
    const parsed = EmitirRecomendacionesSchema.safeParse(args);
    if (!parsed.success) return { ok: false, error: zodErrors(parsed.error) };
    const rec = parsed.data;

    const permitidosSlugs = new Set(ctx.candidatas.map((c) => c.slug));
    const fuera = rec.recomendaciones.filter((r) => !permitidosSlugs.has(r.slug)).map((r) => r.slug);
    if (fuera.length > 0) {
      return { ok: false, error: `Estas carreras no están entre las candidatas: ${fuera.join(', ')}. Elige entre: ${[...permitidosSlugs].join(', ')}.` };
    }

    const problemas: string[] = [];
    const fichasRec = rec.recomendaciones.map((r) => fichaBySlug(r.slug));
    // En el resumen y la invitación también valen las cifras que dijo el propio
    // estudiante ("mi familia puede pagar S/ 800"); en porQueEncaja, solo las de su ficha.
    const generales = new Set([...cifrasPermitidas(fichasRec, ctx.perfil), ...(ctx.cifrasDelEstudiante ?? [])]);
    problemas.push(...revisarTextoParaEstudiante(rec.resumenHallazgos, generales).map((p) => `resumenHallazgos: ${p}`));
    problemas.push(...revisarTextoParaEstudiante(rec.invitacionFamilia, generales).map((p) => `invitacionFamilia: ${p}`));
    rec.recomendaciones.forEach((r, i) => {
      const propias = cifrasPermitidas([fichasRec[i]], ctx.perfil);
      problemas.push(...revisarTextoParaEstudiante(r.porQueEncaja, propias).map((p) => `${r.slug}: ${p}`));
    });
    if (problemas.length > 0) return { ok: false, error: problemas.join(' ') };

    return { ok: true, value: rec };
  },
};

// ---------------------------------------------------------------------------
// responder_sin_datos_de_ingresos (terminal, modo career_qa) — capa 2
// ---------------------------------------------------------------------------

/**
 * El MODELO decide que la pregunta es sobre ingresos (aunque la frase no esté
 * en el detector); el CÓDIGO devuelve el texto fijo. El modelo no redacta nada.
 */
export const responderSinDatosDeIngresos: AgentTool<RespuestaCarreraPayload> = {
  name: 'responder_sin_datos_de_ingresos',
  terminal: true,
  definition: def(
    'responder_sin_datos_de_ingresos',
    'Úsala SOLO cuando el estudiante pregunte por DINERO que se gana al trabajar: sueldo, cuánto cobra o le pagarán, si es bien pagado, si da plata, si le alcanzará el dinero o si se puede vivir de esto. Worky no tiene datos de sueldos y esta herramienta entrega la respuesta oficial. NO la uses si pregunta cuánto cuesta ESTUDIAR (pensión, matrícula) ni si puede trabajar, dónde trabajar o qué hace: eso se responde con la ficha.',
    { motivo: { type: 'string', description: 'En pocas palabras, qué preguntó el estudiante.' } },
    []
  ),
  run(_args, ctx) {
    const pregunta = ctx.ultimaPregunta ?? '';
    if (esPreguntaDeCosto(pregunta) && !esPreguntaDeSueldo(pregunta)) {
      return {
        ok: false,
        error:
          'Esta pregunta es sobre lo que se PAGA por estudiar (pensión), no sobre ingresos. Respóndela con responder_estudiante usando la pensión de la ficha.',
      };
    }
    if (!tieneSenalDeDinero(pregunta)) {
      return {
        ok: false,
        error:
          'La pregunta no habla de dinero ni de ingresos. Respóndela con responder_estudiante usando la ficha (por ejemplo, salidas laborales o duración).',
      };
    }
    return { ok: true, value: RESPUESTA_SIN_SUELDO };
  },
};

// ---------------------------------------------------------------------------
// responder_estudiante (terminal, modo career_qa)
// ---------------------------------------------------------------------------

export const responderEstudiante: AgentTool<RespuestaCarreraPayload> = {
  name: 'responder_estudiante',
  terminal: true,
  definition: def(
    'responder_estudiante',
    'Entrega la respuesta final al estudiante sobre la carrera. SIN cifras: el sistema agrega al final los datos oficiales (años y pensión) de cada carrera que consultaste.',
    {
      texto: {
        type: 'string',
        description: 'Respuesta en 2-3 frases sencillas, SIN números (ni años ni soles). Compara con palabras: "es más corta", "es más accesible".',
      },
      invitacionFamilia: { type: 'string', description: 'Opcional: invitación breve a conversarlo en familia.' },
    },
    ['texto']
  ),
  run(args, ctx) {
    const parsed = RespuestaCarreraSchema.safeParse(args);
    if (!parsed.success) return { ok: false, error: zodErrors(parsed.error) };
    let { texto, invitacionFamilia } = parsed.data;

    // Las cifras las escribe el código (agregarDatosOficiales): así nunca quedan
    // atribuidas a la carrera equivocada ("S/ 900 a S/ 2,500 para ambas carreras").
    // 1.er intento con cifras → se le pide reescribir. Si insiste → el código quita
    // las oraciones con cifras (autocorrección) en vez de gastar más intentos.
    const problemas: string[] = [];
    if ([texto, invitacionFamilia ?? ''].some(tieneCifras)) {
      if ((ctx.avisosCifras ?? 0) === 0) {
        ctx.avisosCifras = 1;
        problemas.push(
          'No escribas cifras (ni años ni soles, tampoco en palabras): el sistema agrega al final los datos oficiales de cada carrera que consultaste. Compara con palabras ("es más corta", "es más accesible").'
        );
      } else {
        texto = quitarOracionesConCifras(texto);
        invitacionFamilia = invitacionFamilia && !tieneCifras(invitacionFamilia) ? invitacionFamilia : undefined;
        if (texto.length < 20) {
          problemas.push('Escribe la respuesta con palabras, sin ninguna cifra.');
        }
      }
    }
    if (texto.length > MAX_TEXTO_MODELO_QA) {
      problemas.push(`Respuesta muy larga: usa máximo 3 frases (${MAX_TEXTO_MODELO_QA} caracteres).`);
    }
    const sinCifras = new Set<number>(); // el chequeo de cifras ya se hizo arriba
    for (const t of [texto, invitacionFamilia ?? '']) {
      for (const p of revisarTextoParaEstudiante(t, sinCifras)) {
        if (!p.startsWith('Las cifras')) problemas.push(p);
      }
    }
    if (problemas.length > 0) return { ok: false, error: [...new Set(problemas)].join(' ') };

    return { ok: true, value: { texto: agregarDatosOficiales(texto, ctx), invitacionFamilia } };
  },
};

/** Largo máximo del texto del modelo en el mini-chat (deja espacio a los datos oficiales). */
export const MAX_TEXTO_MODELO_QA = 380;
const MAX_TEXTO_RESPUESTA = 700; // RespuestaCarreraSchema.texto

const PREGUNTA_COSTO_O_DURACION_RE = /\b(dura|duracion|anos|tiempo|demora|cuesta|costo|precio|caro|cara|pension|pagar|pago|cobran|beca|publica|matricula)\b/;

/**
 * Agrega los datos oficiales del CSV (años y pensión) de las carreras consultadas,
 * la activa primero, cuando aportan: si se comparó con otra carrera o si la
 * pregunta es de costo o duración. Respeta el largo máximo del contrato.
 */
export function agregarDatosOficiales(texto: string, ctx: AgentContext): string {
  const fichas = [...ctx.fichasConsultadas.values()];
  const pregunta = normalizarPregunta(ctx.ultimaPregunta ?? '');
  const aporta = fichas.length > 1 || PREGUNTA_COSTO_O_DURACION_RE.test(pregunta) || esPreguntaDeCosto(pregunta);
  if (!aporta || fichas.length === 0) return texto;

  let resultado = `${texto.trim()} Según la ficha oficial:`;
  let agregadas = 0;
  for (const ficha of fichas) {
    const linea = ` ${lineaDatosOficiales(ficha)}`;
    if (resultado.length + linea.length > MAX_TEXTO_RESPUESTA) break;
    resultado += linea;
    agregadas++;
  }
  return agregadas > 0 ? resultado : texto;
}

/**
 * Autocorrección: primero intenta quitar solo la frase de duración que el modelo
 * suele repetir de la pregunta ("al terminar los 3 años" → "al terminar la carrera",
 * "En 3 años puedes…" → "Puedes…"). Si la oración sigue con cifras o queda muy
 * corta, se quita completa. Nunca deja cifras escritas por el modelo.
 */
export function quitarOracionesConCifras(texto: string): string {
  const oraciones = texto.match(/[^.!?]+[.!?]*/g) ?? [];
  return oraciones
    .map((o) => {
      if (!tieneCifras(o)) return o;
      const reparada = o
        .replace(/\b(al terminar|al acabar|despu[eé]s de|tras|durante)\s+(los|sus|esos)\s+\d+\s+años\b/gi, '$1 la carrera')
        .replace(/^(\s*)(en|con)\s+(solo\s+)?\d+\s+años,?\s*/i, '$1')
        .replace(/^(\s*)(\p{Ll})/u, (_m, esp: string, letra: string) => esp + letra.toUpperCase());
      const palabras = reparada.trim().split(/\s+/).length;
      return !tieneCifras(reparada) && palabras >= 6 ? reparada : '';
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

const normalizarPregunta = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ');
