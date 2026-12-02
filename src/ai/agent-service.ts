/**
 * Orquesta el agente para los dos modos de /api/chat.
 *
 * El servidor (no el modelo) decide qué herramientas están disponibles en
 * cada fase, para que un modelo pequeño no se salte pasos:
 *   - menos de 3 preguntas, o falta la restricción práctica → solo hacer_pregunta
 *   - 3 a 5 preguntas → puede preguntar o recomendar
 *   - 6 preguntas o "resultado directo" → solo puntuar / consultar / emitir
 */
import { CARRERAS_BY_ID } from '@/data/carreras';
import { getPerfilById } from '@/data/perfiles';
import { AgentError, runAgent } from './agent';
import { fichaById, fichaBySlug } from './fichas';
import { numerosEnTexto } from './guards';
import type { LlmClient } from './llm';
import { responderSiEsPreguntaDeSueldo, ultimaPreguntaDelEstudiante } from './sueldos';
import { promptCareerQa, promptDiscovery, type FaseDiscovery } from './prompts';
import { interesesSituacionalesEnTexto, riasecEnTexto } from './senales';
import {
  AVISO_ORIENTACION,
  MAX_PREGUNTAS_DISCOVERY,
  type CareerQaRequest,
  type ChatMessage,
  type ChatResponse,
  type DiscoveryRequest,
  type EmitirRecomendacionesOutput,
  type PresentarPreguntaPayload,
  type RespuestaCarreraPayload,
} from './schemas';
import {
  consultarFichaCarrera,
  emitirRecomendaciones,
  hacerPregunta,
  puntuarCarreras,
  responderEstudiante,
  responderSinDatosDeIngresos,
  RESTRICCION_RE,
  type AgentContext,
  type AgentTool,
} from './tools';

export const MIN_PREGUNTAS_DISCOVERY = 3;
const MAX_PASOS_DISCOVERY = 6;
const MAX_PASOS_CAREER_QA = 5;

export function contarPreguntas(messages: ChatMessage[]): number {
  return messages.filter((m) => m.role === 'assistant').length;
}

export function restriccionYaPreguntada(messages: ChatMessage[]): boolean {
  return messages.some((m) => m.role === 'assistant' && RESTRICCION_RE.test(m.content));
}

/** Sin perfil, desde la 3.ª pregunta, si aún no se preguntó por tiempo/presupuesto. */
export function debePreguntarRestriccion(req: DiscoveryRequest): boolean {
  return (
    !req.activeProfileId &&
    faseDiscovery(req) !== 'recomendar' &&
    contarPreguntas(req.messages) >= MIN_PREGUNTAS_DISCOVERY - 1 &&
    !restriccionYaPreguntada(req.messages)
  );
}

export function faseDiscovery(req: DiscoveryRequest): FaseDiscovery {
  const preguntas = contarPreguntas(req.messages);
  if (req.resultadoDirecto || preguntas >= MAX_PREGUNTAS_DISCOVERY) return 'recomendar';
  if (preguntas < MIN_PREGUNTAS_DISCOVERY) return 'preguntar';
  // Un perfil ficticio ya trae presupuesto y preferencia.
  if (!req.activeProfileId && !restriccionYaPreguntada(req.messages)) return 'preguntar';
  return 'libre';
}

const TOOLS_POR_FASE: Record<FaseDiscovery, AgentTool[]> = {
  preguntar: [hacerPregunta],
  libre: [hacerPregunta, puntuarCarreras, consultarFichaCarrera, emitirRecomendaciones],
  recomendar: [puntuarCarreras, consultarFichaCarrera, emitirRecomendaciones],
} as Record<FaseDiscovery, AgentTool[]>;

function meta(llm: LlmClient, toolCalls: string[]) {
  return { source: 'model' as const, model: llm.model, latencyMs: 0, toolCalls };
}

export async function agentDiscovery(
  req: DiscoveryRequest,
  llm: LlmClient,
  signal?: AbortSignal
): Promise<ChatResponse> {
  const perfil = req.activeProfileId ? getPerfilById(req.activeProfileId) : undefined;
  const preguntasHechas = contarPreguntas(req.messages);
  const fase = faseDiscovery(req);
  const restriccionPreguntada = Boolean(perfil) || restriccionYaPreguntada(req.messages);
  const userText = req.messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('. ');
  const ctx: AgentContext = {
    perfil,
    preguntasHechas,
    preguntasPrevias: req.messages.filter((m) => m.role === 'assistant').map((m) => m.content),
    debeSerRestriccion: debePreguntarRestriccion(req),
    interesesConversacion: interesesSituacionalesEnTexto(userText),
    riasecConversacion: riasecEnTexto(userText),
    pideTecnologia:
      Boolean(perfil?.intereses.some((i) => /tecnolog|program|comput|datos|sistema|videojuego/i.test(i))) ||
      /\b(tecnolog|program|software|codigo|comput|videojuego|redes|web|ciber)/i.test(userText),
    fichasConsultadas: new Map(),
    cifrasDelEstudiante: new Set(
      req.messages.filter((m) => m.role === 'user').flatMap((m) => numerosEnTexto(m.content))
    ),
  };

  const result = await runAgent({
    llm,
    system: promptDiscovery({
      fase,
      preguntasHechas,
      restriccionPreguntada,
      debeSerRestriccion: ctx.debeSerRestriccion ?? false,
      perfil,
    }),
    history: req.messages,
    tools: TOOLS_POR_FASE[fase],
    ctx,
    maxSteps: MAX_PASOS_DISCOVERY,
    signal,
  });

  if (result.toolName === 'hacer_pregunta') {
    return {
      type: 'pregunta',
      pregunta: result.value as PresentarPreguntaPayload,
      aviso: AVISO_ORIENTACION,
      meta: meta(llm, result.toolCalls),
    };
  }
  if (result.toolName === 'emitir_recomendaciones') {
    const rec = result.value as EmitirRecomendacionesOutput;
    return {
      type: 'recomendaciones',
      recomendaciones: rec,
      fichas: rec.recomendaciones.map((r) => fichaBySlug(r.slug)),
      aviso: AVISO_ORIENTACION,
      meta: meta(llm, result.toolCalls),
    };
  }
  throw new AgentError(`Herramienta terminal inesperada: ${result.toolName}`, result.toolCalls);
}

export async function agentCareerQa(
  req: CareerQaRequest,
  llm: LlmClient,
  signal?: AbortSignal
): Promise<ChatResponse> {
  const sueldo = responderSiEsPreguntaDeSueldo(req);
  if (sueldo) return sueldo; // no se consulta al modelo

  const ficha = fichaById(req.activeCarreraId);
  const carrera = CARRERAS_BY_ID[req.activeCarreraId];
  const perfil = req.activeProfileId ? getPerfilById(req.activeProfileId) : undefined;
  const ctx: AgentContext = {
    perfil,
    preguntasHechas: 0,
    fichasConsultadas: new Map([[ficha.slug, ficha]]),
    activeCarreraSlug: ficha.slug,
    ultimaPregunta: ultimaPreguntaDelEstudiante(req),
  };

  const result = await runAgent({
    llm,
    system: promptCareerQa({ ficha, carrera, perfil }),
    history: req.messages,
    tools: [consultarFichaCarrera, responderEstudiante, responderSinDatosDeIngresos] as AgentTool[],
    ctx,
    maxSteps: MAX_PASOS_CAREER_QA,
    signal,
  });

  return {
    type: 'respuesta_carrera',
    carreraId: ficha.id,
    respuesta: result.value as RespuestaCarreraPayload,
    ficha,
    aviso: AVISO_ORIENTACION,
    meta: meta(llm, result.toolCalls),
  };
}
