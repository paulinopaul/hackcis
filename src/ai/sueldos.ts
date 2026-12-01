/**
 * Sueldos: el CSV NO tiene datos de sueldos ni ingresos.
 *
 * Bug que corrige: ante "¿Se gana bien en esto?" el modelo respondía
 * "se puede ganar hasta S/ 900 al mes", confundiendo la PENSIÓN (lo que se
 * paga por estudiar) con el SUELDO (lo que se gana al trabajar).
 *
 * Dos capas, en código y no solo en el prompt:
 *   1. Entrada: si la pregunta es sobre sueldos/ingresos, se responde con un
 *      texto fijo SIN llamar al modelo (agente y respaldo).
 *   2. Salida: guards.ts rechaza cualquier texto del modelo que hable de
 *      sueldos, o de "ganar" junto a una cifra o a dinero.
 */
import { fichaById } from './fichas';
import {
  AVISO_ORIENTACION,
  type CareerQaRequest,
  type ChatResponse,
  type RespuestaCarreraPayload,
} from './schemas';

export const RESPUESTA_SIN_SUELDO: RespuestaCarreraPayload = {
  texto:
    'No tenemos datos de sueldos para esta carrera, así que no podemos decirte cuánto se gana. ' +
    'En la ficha puedes ver en qué trabajan sus egresados (salidas laborales). ' +
    'Para conocer sueldos reales, pregunta en la institución o a personas que ya trabajen en esto.',
  invitacionFamilia:
    'Conversa con tu familia qué es lo que más te importa al elegir y anota tus dudas para la institución.',
};

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Formas de preguntar por sueldos o ingresos (texto ya normalizado: sin tildes,
 * minúsculas, sin signos). Se evitan a propósito las palabras ambiguas que
 * también se usan para la pensión o la admisión:
 *   - "pagar / se paga / pago"  → es lo que paga el estudiante (pensión)
 *   - "ingreso" en singular     → "requisitos / examen de ingreso"
 *   - "ganar experiencia"       → no es dinero
 */
const PATRONES_PREGUNTA_SUELDO: readonly RegExp[] = [
  /\bsueldo/,
  /\bsalari/,
  /\bremunera/,
  /\bingresos\b/,
  /\bingreso (mensual|economico)\b/,
  /\bcuant[oa]s? (\w+ ){0,3}gan/, // cuánto gana / se gana / voy a ganar / podré ganar
  /\bse gana(n)?\b(?! (experiencia|practica|conocimiento))/,
  /\bgan(a|an|as|ar|are|aria|arias|aras)\b (bien|mal|mucho|poco|mas|menos|plata|dinero|lucas|buen)/,
  /\b(me|te|le|les|nos) (pagan|pagarian|pagaran|paga)\b/,
  /\bpagan (bien|mal|mucho|poco)\b/,
  /\bpaga (bien|mal)\b/,
  /\brentable\b/,
  /\b(da|deja) (plata|dinero|lucas)\b/,
  /\blucas\b/,
];

/** ¿La pregunta del estudiante es sobre sueldos o ingresos? */
export function esPreguntaDeSueldo(pregunta: string): boolean {
  const t = normalizar(pregunta);
  return PATRONES_PREGUNTA_SUELDO.some((re) => re.test(t));
}

export function ultimaPreguntaDelEstudiante(req: CareerQaRequest): string {
  return [...req.messages].reverse().find((m) => m.role === 'user')?.content ?? '';
}

/**
 * Si la última pregunta del mini-chat es sobre sueldos, devuelve la respuesta
 * fija (sin llamar al modelo). Si no, devuelve null y sigue el flujo normal.
 */
export function responderSiEsPreguntaDeSueldo(req: CareerQaRequest): ChatResponse | null {
  if (!esPreguntaDeSueldo(ultimaPreguntaDelEstudiante(req))) return null;
  const ficha = fichaById(req.activeCarreraId);
  return {
    type: 'respuesta_carrera',
    carreraId: ficha.id,
    respuesta: RESPUESTA_SIN_SUELDO,
    ficha,
    aviso: AVISO_ORIENTACION,
    meta: {
      // El contrato no tiene un valor "regla"; se informa como respuesta fija con su motivo.
      source: 'fallback',
      model: 'regla-sueldos',
      latencyMs: 0,
      toolCalls: [],
      fallbackReason: 'Pregunta sobre sueldos: el CSV no tiene ese dato, respuesta fija.',
    },
  };
}

/** Palabras que nunca deben aparecer en una respuesta: el CSV no tiene sueldos. */
const MENCION_SUELDO_RE = /\b(sueldo|salari|remunera|ingresos\b)/;
const GANAR_RE = /\bgan(a|as|an|ar|aras|aran|aria|arias|arian|are|ando)\b/;
const DINERO_RE = /\d|s\/|\bsoles\b|\bdinero\b|\bplata\b|\blucas\b/;

/**
 * ¿El texto del modelo habla de sueldos? Rechaza:
 *   - cualquier mención de sueldo / salario / remuneración / ingresos, y
 *   - "ganar" en la misma oración que una cifra o dinero ("puede ganar hasta S/ 900").
 * Permite "ganar experiencia" o "ganar confianza".
 */
export function mencionaSueldo(texto: string): boolean {
  return texto
    .split(/[.!?¿¡\n]+/)
    .map(normalizar)
    .some((oracion) => MENCION_SUELDO_RE.test(oracion) || (GANAR_RE.test(oracion) && DINERO_RE.test(oracion)));
}
