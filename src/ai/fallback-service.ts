/**
 * Respaldo de la demo: responde SIN modelo.
 *
 * Orden de preferencia:
 *   1. Respuestas precalculadas por el agente (fallback-demos.generated.ts).
 *   2. Motor determinista: pre-scoring + plantillas con datos del CSV.
 *
 * Nunca falla: si llegamos aquí, el frontend siempre recibe algo válido.
 */
import { CARRERAS } from '@/data/carreras';
import { getPerfilById } from '@/data/perfiles';
import type { PerfilEstudiante } from '@/domain/vocational/types';
import { contarPreguntas, debePreguntarRestriccion } from './agent-service';
import { describirPension, fichaById, fichaBySlug } from './fichas';
import { FALLBACK_DEMOS } from './fallback-demos.generated';
import { MOCK_PREGUNTAS } from './mock-service';
import {
  AVISO_ORIENTACION,
  EmitirRecomendacionesSchema,
  MAX_PREGUNTAS_DISCOVERY,
  type CareerQaRequest,
  type ChatMessage,
  type ChatResponse,
  type DiscoveryRequest,
  type EmitirRecomendacionesOutput,
  type FichaCarrera,
  type RespuestaCarreraPayload,
} from './schemas';
// ⚠️ Provisional hasta que exista src/domain/vocational/scoring.ts (rol Datos y lógica).
import { scoreCarreras, type CarreraScore, type ScoringSignals } from './scoring-provisional';
import { interesesEnTexto, preferenciaDesdeTexto, senalesDesdePerfil } from './senales';
import {
  esPreguntaDeCosto,
  esPreguntaDeSueldo,
  RESPUESTA_SIN_SUELDO,
  responderSiEsPreguntaDeSueldo,
  tieneSenalDeDinero,
} from './sueldos';

const INVITACION_FAMILIA =
  'Revisen juntos estas tres opciones: comparen duración, lo que se paga por estudiar (pensión) y qué harías en un día normal. La decisión es tuya y de tu familia.';

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]/g, '').trim();

function textoUsuario(messages: ChatMessage[]): string {
  return messages.filter((m) => m.role === 'user').map((m) => m.content).join('. ');
}

function meta(reason: string) {
  return { source: 'fallback' as const, model: 'determinista', latencyMs: 0, toolCalls: [], fallbackReason: reason };
}

function recortar(texto: string, max: number): string {
  return texto.length <= max ? texto : `${texto.slice(0, max - 1).trimEnd()}…`;
}

/** Elige 3: las 2 mejores y, si hay, una tercera de otro tipo (universitaria/técnica) dentro del top 8. */
export function elegirTres(scores: CarreraScore[]): CarreraScore[] {
  const [primera, segunda] = scores;
  const tipo = (s: CarreraScore) => fichaBySlug(s.slug).tipo;
  const resto = scores.slice(2, 8);
  const tercera =
    resto.find((s) => tipo(s) !== tipo(primera) && tipo(s) !== tipo(segunda)) ??
    resto.find((s) => tipo(s) !== tipo(primera)) ??
    scores[2];
  return [primera, segunda, tercera];
}

function porQueEncaja(score: CarreraScore, ficha: FichaCarrera): string {
  const gusto =
    score.interesesCoincidentes.length > 0
      ? `Conecta con lo que te gusta: ${score.interesesCoincidentes.join(', ')}.`
      : 'Encaja con tu forma de trabajar y tus cursos fuertes.';
  const tipo = ficha.tipo === 'Programa técnico' ? 'programa técnico' : 'carrera universitaria';
  return recortar(`${gusto} Es un${tipo.startsWith('p') ? '' : 'a'} ${tipo} de ${ficha.duracionAnios} años.`, 220);
}

export function recomendacionDeterminista(
  messages: ChatMessage[],
  perfil?: PerfilEstudiante
): EmitirRecomendacionesOutput {
  const texto = textoUsuario(messages);
  const base: ScoringSignals = perfil ? senalesDesdePerfil(perfil) : { intereses: [] };
  const deTexto = preferenciaDesdeTexto(texto);
  const signals: ScoringSignals = {
    ...base,
    intereses: [...new Set([...base.intereses, ...interesesEnTexto(texto)])],
    preferenciaDuracion:
      deTexto.preferenciaDuracion !== 'indiferente' ? deTexto.preferenciaDuracion : base.preferenciaDuracion,
    soloPublicaOBeca: base.soloPublicaOBeca || deTexto.soloPublicaOBeca,
  };
  // Si cambió la lista de intereses, que el RIASEC se vuelva a derivar de ella.
  if (!perfil) delete signals.riasec;

  const tres = elegirTres(scoreCarreras(signals, CARRERAS));
  const fichas = tres.map((s) => fichaBySlug(s.slug));
  const masEconomica = tres.slice(1).reduce((a, b) => (b.desglose.economia > a.desglose.economia ? b : a));

  const intereses = signals.intereses.slice(0, 3);
  const resumenHallazgos = intereses.length
    ? `Por lo que contaste, te interesan ${intereses.join(', ')}.${perfil ? ` Tus fortalezas: ${perfil.fortalezas.join(' y ')}.` : ''} Con eso y tu situación práctica elegimos tres caminos para explorar.`
    : 'Con lo que conversamos elegimos tres caminos para explorar. Puedes contarme más de lo que te gusta para afinar la búsqueda.';

  return EmitirRecomendacionesSchema.parse({
    resumenHallazgos: recortar(resumenHallazgos, 360),
    invitacionFamilia: INVITACION_FAMILIA,
    recomendaciones: tres.map((s, i) => ({
      slug: s.slug,
      etiquetaAfinidad:
        i === 0 ? 'Afinidad muy alta' : s === masEconomica ? 'Buen equilibrio práctico' : 'Alternativa a explorar',
      porQueEncaja: porQueEncaja(s, fichas[i]),
    })),
  });
}

export function fallbackDiscovery(req: DiscoveryRequest, reason: string): ChatResponse {
  const preguntasHechas = contarPreguntas(req.messages);
  if (!req.resultadoDirecto && preguntasHechas < MAX_PREGUNTAS_DISCOVERY) {
    const fija = debePreguntarRestriccion(req)
      ? MOCK_PREGUNTAS.find((p) => p.esRestriccionPractica)!
      : MOCK_PREGUNTAS[preguntasHechas];
    return {
      type: 'pregunta',
      pregunta: { ...fija, numeroPregunta: preguntasHechas + 1 },
      aviso: AVISO_ORIENTACION,
      meta: meta(reason),
    };
  }

  const perfil = req.activeProfileId ? getPerfilById(req.activeProfileId) : undefined;
  const precalculada = req.activeProfileId ? FALLBACK_DEMOS.recomendaciones[req.activeProfileId] : undefined;
  const rec = precalculada ?? recomendacionDeterminista(req.messages, perfil);
  return {
    type: 'recomendaciones',
    recomendaciones: rec,
    fichas: rec.recomendaciones.map((r) => fichaBySlug(r.slug)),
    aviso: AVISO_ORIENTACION,
    meta: { ...meta(reason), model: precalculada ? `precalculado (${FALLBACK_DEMOS.modelo})` : 'determinista' },
  };
}

export function respuestaDeterminista(pregunta: string, ficha: FichaCarrera): RespuestaCarreraPayload {
  // Antes que cualquier otra regla: "¿pagan bien?" no debe caer en la regla de pensión.
  if (esPreguntaDeSueldo(pregunta)) return RESPUESTA_SIN_SUELDO;
  // Sin modelo no podemos interpretar frases nuevas: si habla de dinero y no del
  // costo de estudiar ("¿me alcanzará para los gastos de mi casa?"), mejor el texto fijo.
  if (tieneSenalDeDinero(pregunta) && !esPreguntaDeCosto(pregunta)) return RESPUESTA_SIN_SUELDO;
  const q = normalizar(pregunta);
  const partes: string[] = [];
  if (/dura|anos|tiempo|cuanto demora/.test(q)) {
    partes.push(`${ficha.nombre} es un${ficha.tipo === 'Programa técnico' ? ' programa técnico' : 'a carrera universitaria'} de ${ficha.duracionAnios} años.`);
  }
  if (/cuest|pension|pag|cobr|caro|precio|soles|plata|dinero|beca|publica|matricul/.test(q)) {
    partes.push(describirPension(ficha));
  }
  if (/requis|ingres|admision|necesit|postul/.test(q)) {
    partes.push(`Para entrar se pide: ${ficha.requisitos.join(', ')}.`);
  }
  if (/trabaj|empleo|salida|donde|chamba/.test(q)) {
    partes.push(`Puedes trabajar en: ${ficha.salidasLaborales.join(', ')}.`);
  }
  if (partes.length === 0) {
    partes.push(
      `${ficha.nombre}: ${ficha.tipo.toLowerCase()} de ${ficha.duracionAnios} años.`,
      describirPension(ficha),
      `Salidas laborales: ${ficha.salidasLaborales.join(', ')}.`
    );
  }
  return {
    texto: recortar(partes.join(' '), 700),
    invitacionFamilia: 'Conversa estos datos con tu familia y anota tus dudas para preguntarlas en la institución.',
  };
}

export function fallbackCareerQa(req: CareerQaRequest, reason: string): ChatResponse {
  const sueldo = responderSiEsPreguntaDeSueldo(req);
  if (sueldo) return sueldo;
  const ficha = fichaById(req.activeCarreraId);
  const ultima = [...req.messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const precalculada = FALLBACK_DEMOS.respuestasCarrera[req.activeCarreraId]?.find(
    (r) => normalizar(r.pregunta) === normalizar(ultima)
  );
  return {
    type: 'respuesta_carrera',
    carreraId: ficha.id,
    respuesta: precalculada?.respuesta ?? respuestaDeterminista(ultima, ficha),
    ficha,
    aviso: AVISO_ORIENTACION,
    meta: { ...meta(reason), model: precalculada ? `precalculado (${FALLBACK_DEMOS.modelo})` : 'determinista' },
  };
}
