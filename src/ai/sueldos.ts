/**
 * Ingresos vs. pensión. El CSV NO tiene datos de sueldos ni ingresos.
 *
 * Bug: el modelo confundía la PENSIÓN (lo que se paga por estudiar) con un
 * SUELDO ("se puede ganar hasta S/ 900", "puedes vivir bien porque la pensión
 * va hasta 900"). Tres capas, todas en código:
 *
 *   Capa 3 (este archivo, primer filtro): detector de preguntas de ingresos,
 *     con tolerancia a errores de tipeo. Si acierta, se responde el texto fijo
 *     sin llamar al modelo.
 *   Capa 2 (tools.ts): herramienta `responder_sin_datos_de_ingresos`. Para las
 *     frases que el detector no conoce, el MODELO decide que es una pregunta de
 *     ingresos y el CÓDIGO devuelve el texto fijo.
 *   Capa 1 (este archivo + guards): toda mención de la pensión debe decir que
 *     es lo que se PAGA por estudiar; el modelo no puede hablar de sueldos.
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

/** Minúsculas, sin tildes ni signos, espacios simples. */
export const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// ---------------------------------------------------------------------------
// Corrección de errores de tipeo ("cuanto gna", "suledo")
// ---------------------------------------------------------------------------

/** Distancia de edición con transposición (OSA): "gna"→"gana" = 1, "suledo"→"sueldo" = 1. */
export function distancia(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + costo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** Palabras clave que se corrigen si vienen con un error de tipeo. */
const CLAVES_CORREGIBLES = ['sueldo', 'sueldos', 'salario', 'salarios', 'gana', 'ganan', 'ganar', 'ganaria', 'rentable', 'pagado'];
/** Palabras reales a 1 letra de distancia que NO deben corregirse. */
const NO_CORREGIR = new Set([
  'ganas', 'gama', 'gala', 'gasa', 'gata', 'gafa', 'gane', 'gano',
  'suelo', 'suelos', 'suelto', 'sueltos',
  'pagar', 'pagan', 'pagada', 'pegado', 'pasado',
]);

export function corregirTipeo(textoNormalizado: string): string {
  return textoNormalizado
    .split(' ')
    .map((palabra) => {
      if (palabra.length < 3 || NO_CORREGIR.has(palabra) || CLAVES_CORREGIBLES.includes(palabra)) return palabra;
      const clave = CLAVES_CORREGIBLES.find((c) => c[0] === palabra[0] && distancia(palabra, c) === 1);
      return clave ?? palabra;
    })
    .join(' ');
}

// ---------------------------------------------------------------------------
// Capa 3: detector de preguntas de ingresos (primer filtro)
// ---------------------------------------------------------------------------

/** La frase habla del costo de ESTUDIAR (pensión, matrícula…): las palabras ambiguas no cuentan. */
const CONTEXTO_COSTO_RE =
  /\b(pension\w*|matricul\w*|mensualidad\w*|cuotas?|inscripcion|estudiar|estudios|por (la carrera|ciclo|semestre|clases|mes de clases)|(la|el) (universidad|instituto|institucion))\b/;

/** Siempre indican ingresos. */
const PATRONES_INGRESOS: readonly RegExp[] = [
  /\bsueldos?\b/,
  /\bsalari/,
  /\bremunera/,
  /\bingresos\b/,
  /\bingreso (mensual|economico)\b/,
  /\bcuant[oa]s? (\w+ ){0,3}gan/, // cuánto gana / se gana / voy a ganar / podré ganar
  /\bse gana(n)?\b(?! (experiencia|practica|conocimiento))/,
  /\bgan(a|an|as|ar|are|aria|arias|aras)\b (bien|mal|mucho|poco|mas|menos|plata|dinero|lucas|buen)/,
  /\b(me|te|le|les|nos) (pagan|pagarian|pagaran|paga|van a pagar|vas a pagar|pagaria)\b/,
  /\bpagan (bien|mal|mucho|poco)\b/,
  /\bpaga (bien|mal)\b/,
  /\b(bien|mal|mejor|peor) pagad[oa]s?\b/,
  /\bpagar(an|ian)? cuando trabaj/,
  /\brentable\b/,
  /\b(da|deja|dara|dejara) (plata|dinero|lucas)\b/,
  /\b(tener|ganar|hacer) (plata|dinero|lucas)\b/,
  /\blucas\b/,
  /\bvivir (bien )?(de|con) (esto|eso|esta|esa|ello|la carrera|lo que)\b/,
  /\bse puede vivir\b/,
  /\b(hacerme|hacerse|volverme|ser) rico\b/,
];

/** Solo indican ingresos si la frase NO habla del costo de estudiar ("¿cuánto cobran de pensión?"). */
const PATRONES_AMBIGUOS: readonly RegExp[] = [
  /\bcobr(a|an|aria|arian|are|aras|aremos)\b/,
  /\b(la|una|buena|mala) paga\b/,
  /\bcuanto pagan\b/,
];

/** ¿La pregunta del estudiante es sobre sueldos o ingresos? */
export function esPreguntaDeSueldo(pregunta: string): boolean {
  const t = corregirTipeo(normalizar(pregunta));
  if (PATRONES_INGRESOS.some((re) => re.test(t))) return true;
  return !CONTEXTO_COSTO_RE.test(t) && PATRONES_AMBIGUOS.some((re) => re.test(t));
}

/** ¿La pregunta es claramente sobre lo que cuesta estudiar? (para impedir usar mal la herramienta de ingresos) */
export function esPreguntaDeCosto(pregunta: string): boolean {
  const t = normalizar(pregunta);
  return (
    CONTEXTO_COSTO_RE.test(t) ||
    /\b(cuesta|cuestan|costo|precio|caro|cara|barato|barata|beca)\b/.test(t) ||
    /\bcuanto (hay que |tengo que |tendria que |se )?pag(a|ar|o)\b/.test(t)
  );
}

/**
 * ¿La pregunta tiene ALGUNA señal de dinero o bienestar económico? Es un control
 * amplio para la herramienta de ingresos: si el modelo la elige para algo como
 * "¿se puede trabajar mientras se estudia?", no hay señal y se rechaza.
 */
export function tieneSenalDeDinero(pregunta: string): boolean {
  const t = corregirTipeo(normalizar(pregunta));
  return (
    /\b(plata|platita|dinero|lucas|soles|billete\w*|gan\w*|cobr\w*|pag\w*|sueld\w*|salari\w*|ingres\w*|remunera\w*|vivir|alcanz\w*|ric[oa]s?|riqueza|manten\w*|compr\w*|econom\w*|rentab\w*|lujo\w*|pobre\w*|deuda\w*|gasto\w*|estabilidad|caro|cara)\b/.test(t) ||
    /\bcuanto (\w+ )?cae\b/.test(t) // jerga: "¿cuánto cae al mes?"
  );
}

export function ultimaPreguntaDelEstudiante(req: CareerQaRequest): string {
  return [...req.messages].reverse().find((m) => m.role === 'user')?.content ?? '';
}

/**
 * Si la última pregunta del mini-chat es sobre ingresos, devuelve la respuesta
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

// ---------------------------------------------------------------------------
// Capa 1: reglas sobre lo que ESCRIBE el modelo
// ---------------------------------------------------------------------------

const oraciones = (texto: string) => texto.split(/[.!?¿¡\n]+/).map(normalizar).filter(Boolean);

const MENCION_SUELDO_RE = /\b(sueldo|salari|remunera|ingresos\b)/;
const GANAR_RE = /\bgan(a|as|an|ar|aras|aran|aria|arias|arian|are|ando)\b/;
const COBRAR_RE = /\bcobr\w*/;
const DINERO_RE = /\d|s\/|\bsoles\b|\bdinero\b|\bplata\b|\blucas\b/;
const PROMESA_INGRESOS_RE =
  /\bvivir (bien|comodo|tranquilo)|\bvivir (de|con) (esto|eso|esta|esa|la carrera|lo que)|\b(bien|mal|mejor|peor) pagad|\b(tener|ganar|hacer) (plata|dinero|lucas)|\b(hacerte|hacerse|volverte) rico/;

/**
 * ¿El texto del modelo habla de ingresos? Rechaza:
 *   - sueldo / salario / remuneración / ingresos,
 *   - "ganar" o "cobrar" junto a una cifra o dinero (salvo que la oración hable del costo de estudiar),
 *   - promesas de ingresos: "puedes vivir bien", "es bien pagada", "vas a tener plata".
 * Permite "ganar experiencia".
 */
export function mencionaSueldo(texto: string): boolean {
  return oraciones(texto).some(
    (o) =>
      MENCION_SUELDO_RE.test(o) ||
      PROMESA_INGRESOS_RE.test(o) ||
      (GANAR_RE.test(o) && DINERO_RE.test(o)) ||
      (COBRAR_RE.test(o) && DINERO_RE.test(o) && !CONTEXTO_COSTO_RE.test(o))
  );
}

/**
 * Capa 1: toda oración que mencione la pensión debe decir que es lo que se
 * PAGA por ESTUDIAR. Devuelve las oraciones que no lo hacen.
 */
export function pensionSinAclarar(texto: string): string[] {
  return oraciones(texto).filter((o) => /\bpension/.test(o) && !(/\bpag\w*/.test(o) && /\bestudi\w*/.test(o)));
}
