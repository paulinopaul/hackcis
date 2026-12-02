/**
 * Contrato de /api/chat entre frontend y backend.
 *
 * Basado en PLAN.md §2.2. Cualquier cambio aquí afecta al frontend:
 * coordinar con el equipo antes de modificarlo.
 */
import { z } from 'zod';
import { CARRERA_IDS, CARRERA_SLUGS } from '@/data/carreras.generated';

/** Frase obligatoria de las bases del reto. */
export const AVISO_ORIENTACION = 'La herramienta orienta, no decide por el estudiante.';

export const MAX_PREGUNTAS_DISCOVERY = 6;

export const CarreraSlugEnum = z.enum(CARRERA_SLUGS);
export const CarreraIdEnum = z.enum(CARRERA_IDS);
export const PerfilIdSchema = z.string().regex(/^P(0[1-9]|10)$/, 'Perfil inválido (P01–P10).');

// ---------------------------------------------------------------------------
// Petición
// ---------------------------------------------------------------------------

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(1000),
});

const MessagesSchema = z.array(ChatMessageSchema).min(1).max(20);

export const DiscoveryRequestSchema = z.object({
  mode: z.literal('discovery'),
  messages: MessagesSchema,
  /** Perfil ficticio de demo (P01–P10). Aporta notas y presupuesto al puntaje. */
  activeProfileId: PerfilIdSchema.optional(),
  /** Botón "Ver resultado directo": salta las preguntas y recomienda ya. */
  resultadoDirecto: z.boolean().optional(),
});

export const CareerQaRequestSchema = z.object({
  mode: z.literal('career_qa'),
  activeCarreraId: CarreraIdEnum,
  messages: MessagesSchema,
  activeProfileId: PerfilIdSchema.optional(),
});

export const ChatRequestSchema = z.discriminatedUnion('mode', [
  DiscoveryRequestSchema,
  CareerQaRequestSchema,
]);

// ---------------------------------------------------------------------------
// Salidas del agente (lo que el modelo puede "decir"; todo se valida con zod)
// ---------------------------------------------------------------------------

export const PresentarPreguntaSchema = z.object({
  numeroPregunta: z.number().int().min(1).max(MAX_PREGUNTAS_DISCOVERY),
  pregunta: z.string().trim().min(5).max(180),
  opcionesRapidas: z.array(z.string().trim().min(1).max(48)).min(3).max(4),
  esRestriccionPractica: z.boolean(),
});

export const EtiquetaAfinidadEnum = z.enum([
  'Afinidad muy alta',
  'Buen equilibrio práctico',
  'Alternativa a explorar',
]);

export const RecomendacionItemSchema = z.object({
  slug: CarreraSlugEnum,
  etiquetaAfinidad: EtiquetaAfinidadEnum,
  porQueEncaja: z.string().trim().min(10).max(220),
});

export const EmitirRecomendacionesSchema = z.object({
  resumenHallazgos: z.string().trim().min(10).max(360),
  invitacionFamilia: z.string().trim().min(10).max(220),
  recomendaciones: z
    .array(RecomendacionItemSchema)
    .length(3)
    .refine((items) => new Set(items.map((i) => i.slug)).size === 3, {
      message: 'Debe recomendar exactamente 3 carreras diferentes.',
    }),
});

export const RespuestaCarreraSchema = z.object({
  texto: z.string().trim().min(5).max(700),
  invitacionFamilia: z.string().trim().min(5).max(220).optional(),
});

// ---------------------------------------------------------------------------
// Fichas: datos de carrera que salen SOLO del CSV (nunca del modelo)
// ---------------------------------------------------------------------------

export const FichaCarreraSchema = z.object({
  id: CarreraIdEnum,
  slug: CarreraSlugEnum,
  nombre: z.string(),
  tipo: z.enum(['Carrera universitaria', 'Programa técnico']),
  duracionAnios: z.number().int().positive(),
  pensionMinSoles: z.number().int().nonnegative(),
  pensionMaxSoles: z.number().int().nonnegative(),
  pensionTexto: z.string(),
  requisitos: z.array(z.string()),
  salidasLaborales: z.array(z.string()),
  /** Campos enriquecidos opcionales; solo se llenan desde código/CSV, nunca desde el modelo. */
  area: z.string().optional(),
  cursosRelacionados: z.array(z.string()).optional(),
  gastosExtra: z.array(z.string()).optional(),
  temasClave: z.array(z.string()).optional(),
  unDia: z.array(z.string()).optional(),
});

// ---------------------------------------------------------------------------
// Respuesta de /api/chat
// ---------------------------------------------------------------------------

export const ResponseMetaSchema = z.object({
  /** model = respuesta del agente; fallback = respaldo precalculado; mock = respuestas fijas. */
  source: z.enum(['model', 'fallback', 'mock']),
  model: z.string().optional(),
  latencyMs: z.number().nonnegative(),
  /** Herramientas que usó el agente en este turno (para mostrar/explicar en la demo). */
  toolCalls: z.array(z.string()).default([]),
  /** Motivo del respaldo, si se usó. */
  fallbackReason: z.string().optional(),
  /** true si en este turno se redactó PII del estudiante antes de responder. */
  privacidadProtegida: z.boolean().optional(),
});

const ResponseBase = {
  aviso: z.literal(AVISO_ORIENTACION),
  meta: ResponseMetaSchema,
};

export const PreguntaResponseSchema = z.object({
  type: z.literal('pregunta'),
  pregunta: PresentarPreguntaSchema,
  ...ResponseBase,
});

export const RecomendacionesResponseSchema = z.object({
  type: z.literal('recomendaciones'),
  recomendaciones: EmitirRecomendacionesSchema,
  /** Ficha CSV de cada recomendación, en el mismo orden. */
  fichas: z.array(FichaCarreraSchema).length(3),
  ...ResponseBase,
});

export const RespuestaCarreraResponseSchema = z.object({
  type: z.literal('respuesta_carrera'),
  carreraId: CarreraIdEnum,
  respuesta: RespuestaCarreraSchema,
  ficha: FichaCarreraSchema,
  ...ResponseBase,
});

export const ChatResponseSchema = z.discriminatedUnion('type', [
  PreguntaResponseSchema,
  RecomendacionesResponseSchema,
  RespuestaCarreraResponseSchema,
]);

export const ChatErrorResponseSchema = z.object({
  type: z.literal('error'),
  error: z.object({
    code: z.enum(['invalid_request', 'internal_error']),
    message: z.string(),
    issues: z.array(z.string()).optional(),
  }),
});

// ---------------------------------------------------------------------------
// Tipos inferidos
// ---------------------------------------------------------------------------

export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatRequest = z.infer<typeof ChatRequestSchema>;
export type DiscoveryRequest = z.infer<typeof DiscoveryRequestSchema>;
export type CareerQaRequest = z.infer<typeof CareerQaRequestSchema>;
export type PresentarPreguntaPayload = z.infer<typeof PresentarPreguntaSchema>;
export type EmitirRecomendacionesOutput = z.infer<typeof EmitirRecomendacionesSchema>;
export type RespuestaCarreraPayload = z.infer<typeof RespuestaCarreraSchema>;
export type FichaCarrera = z.infer<typeof FichaCarreraSchema>;
export type ResponseMeta = z.infer<typeof ResponseMetaSchema>;
export type ChatResponse = z.infer<typeof ChatResponseSchema>;
export type ChatErrorResponse = z.infer<typeof ChatErrorResponseSchema>;
