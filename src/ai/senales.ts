/**
 * Señales para el pre-scoring: vocabulario cerrado de intereses (del CSV)
 * y conversión de un perfil ficticio P01–P10 a ScoringSignals.
 */
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { CARRERAS } from '@/data/carreras';
import type { PerfilEstudiante, RiasecCode } from '@/domain/vocational/types';
import type { ChatMessage } from './schemas';
import { riasecDesdeIntereses, type PreferenciaDuracion, type ScoringSignals } from './scoring-provisional';

/** Todos los valores de `intereses_afines` del CSV, sin repetir. */
export const INTERESES_CSV = [
  ...new Set(CARRERAS_BASE.flatMap((c) => c.interesesAfines)),
].sort() as [string, ...string[]];

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const VOCAB_POR_LONGITUD = [...INTERESES_CSV].sort((a, b) => b.length - a.length);

/**
 * Busca en un texto libre los intereses del vocabulario CSV (palabras completas).
 * Gana la frase más larga: "redes sociales" no cuenta también como "redes".
 */
export function interesesEnTexto(texto: string): string[] {
  let t = ` ${normalizar(texto).replace(/[^a-z0-9ñ]+/g, ' ')} `;
  const encontrados: string[] = [];
  for (const interes of VOCAB_POR_LONGITUD) {
    const frase = ` ${normalizar(interes)} `;
    if (t.includes(frase)) {
      encontrados.push(interes);
      t = t.split(frase).join(' | ');
    }
  }
  return encontrados;
}

export function preferenciaDesdeTexto(texto: string): {
  preferenciaDuracion: PreferenciaDuracion;
  soloPublicaOBeca: boolean;
} {
  const t = normalizar(texto);
  const soloPublicaOBeca = /publica|beca/.test(t);
  if (/corta|tecnic|trabajar pronto|3 anos/.test(t)) return { preferenciaDuracion: 'corta', soloPublicaOBeca };
  if (/universidad|larga|5 anos/.test(t)) return { preferenciaDuracion: 'larga', soloPublicaOBeca };
  return { preferenciaDuracion: 'indiferente', soloPublicaOBeca };
}

const RIASEC_PATTERNS: Record<RiasecCode, RegExp[]> = {
  R: [
    /\breparar\b|\barmar\b|\bdesarmar\b|\bmaquina|\bmotor\b|\bauto|\bcarro|\btaller\b/,
    /\bherramienta|\bcable|\bcircuito|\bmanual\b|\bprecision\b|\belectric|\binstalacion/,
    /\bobras?\b|\bconstruir\b|\bconstruccion|\bcampo\b|\bterreno\b|\bmapa|\bnaturaleza|\brio\b|\bplanta/,
    /\bcocina|\bcocinar|\bingredient|\brobot/,
  ],
  I: [
    /\binvestig|\banaliz|\bdatos?\b|\bcausa\b|\bpor que\b|\bciencia|\bexperimento|\blaboratorio/,
    /\bdiagnostico|\bpatron|\bobservar|\bestadistica|\bcalcular|\bnumero|\bmatematica|\bfisica|\bquimica/,
    /\bprogramar\b|\bcodigo\b|\baplicacion|\bseguridad digital|\bfalla|\bprobar\b/,
  ],
  A: [
    /\bdisen\w*|\bdibujar\b|\bcreativ|\bcrear\b|\bpresentacion|\bse vea increible|\bestetica\b|\bvisual\b/,
    /\barte\b|\bmusica\b|\bvideo|\bcolor|\bilustr|\bfotografia|\bmaqueta|\bestilo\b/,
    /\bcontar historias|\bescribir\b|\bredact|\bcomunicacion|\bmedios\b|\bpublicidad|\bimaginar\b/,
  ],
  S: [
    /\bayud\w*|\bcalmo?\b|\bcalmar\b|\bmediar\b|\batrasado|\bescuchar\b|\bacompanar\b/,
    /\bense[nñ]ar\b|\bexplicar\b|\bcapacitar\b|\bpaciente|\bsalud\b|\bcuidar\b|\bbienestar\b/,
    /\bpersonas?\b|\bcomunidad|\bgrupo\b|\bconversamos\b|\batiendo\b|\batender\b|\bidioma|\bingles\b/,
  ],
  E: [
    /\blider\w*|\bnegocio|\bemprend\w*|\bconvenc\w*|\bpersuad\w*|\bvender\b|\bnegoci\w*/,
    /\bcoordin\w*|\biniciativa\b|\bdecid\w*|\briesgo\b|\bcliente|\bmarketing\b|\bempresa/,
    /\bdebate|\bdebatir\b|\bargument\w*|\brepresent\w*|\bviajar\b|\bhotel|\bturismo/,
  ],
  C: [
    /\bcronograma\b|\bordeno?\b|\bordenar\b|\borganiz\w*|\breparto tareas|\breglas?\b|\bprotocolo/,
    /\bplanilla|\bpresupuesto\b|\bcuenta|\bcontabilidad|\bfinanzas?\b|\bdetalle|\bregistro\b|\bcontrol/,
    /\brevisar\b|\bmanual\b|\bpaso a paso|\bproceso|\barchivo|\bhorarios?\b|\brutas?\b/,
  ],
};

const SITUACIONAL_A_INTERESES: Array<[RegExp, string[]]> = [
  [/\bcalmo\b|\batrasado\b|\bmediar\b|\bpersonas?\b|\bescuchar\b|\bcuidar\b/, ['ayudar a personas', 'escuchar']],
  [/\bcomunidad\b|\bsocial\b|\bbarrio\b/, ['comunidad', 'ayudar a personas']],
  [/\bense[nñ]ar\b|\bexplicar\b/, ['enseñar', 'ayudar a personas']],
  [/\bsalud\b|\bpaciente|\bprimeros auxilios/, ['salud', 'ayudar a personas']],
  [/\bse vea increible\b|\bpresentacion\b|\bestetica\b|\bvisual\b|\bimaginar\b/, ['diseño', 'creatividad']],
  [/\bdibuj|\bilustr|\bmaqueta\b/, ['dibujar', 'diseño']],
  [/\bcontar historias|\bredact|\bnoticia|\bmedio|\bvideo/, ['contar historias', 'medios', 'creatividad']],
  [/\bcronograma\b|\breparto tareas|\bplan\b|\borganiz/, ['organizar', 'mejorar procesos']],
  [/\borden\b|\bcuentas?\b|\bpresupuesto\b|\bplanilla\b|\bregistro\b/, ['orden', 'números']],
  [/\blider\w*|\bconvenc|\bnegoci|\bemprend|\bcliente/, ['liderar', 'negocios', 'emprender']],
  [/\binvestig|\bcausa\b|\bexperimento|\banaliz|\bdatos?\b/, ['investigar', 'analizar', 'datos']],
  [/\breparar\b|\bherramienta|\bmotor\b|\btaller\b|\bdesarmar\b/, ['armar cosas', 'reparar equipos', 'máquinas']],
  [/\bcampo\b|\bnaturaleza\b|\bmedio ambiente|\brio\b/, ['trabajo de campo', 'naturaleza', 'medio ambiente']],
  [/\bcocina|\bingredient|\breceta/, ['cocinar', 'creatividad']],
  [/\bargument|\bdebate|\bjusticia|\bleer\b/, ['debatir', 'leer', 'justicia']],
  [/\bidioma|\bviajar\b|\bturista|\bhotel/, ['idiomas', 'viajar', 'atender personas']],
];

/**
 * Extrae pesos RIASEC (0-3) a partir de respuestas situacionales cotidianas y texto libre.
 * Mantiene equilibrio en las 6 dimensiones sin sesgar hacia tecnología.
 */
export function riasecEnTexto(texto: string): Partial<Record<RiasecCode, number>> {
  const t = ` ${normalizar(texto).replace(/[^a-z0-9ñ]+/g, ' ')} `;
  const conteos: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const code of ['R', 'I', 'A', 'S', 'E', 'C'] as const) {
    for (const pattern of RIASEC_PATTERNS[code]) {
      const global = new RegExp(pattern.source, 'g');
      const matches = t.match(global);
      if (matches) conteos[code] += Math.min(2, matches.length);
    }
  }

  const activos = (Object.entries(conteos) as [RiasecCode, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  if (activos.length === 0) return {};
  const max = activos[0][1];
  const resultado: Partial<Record<RiasecCode, number>> = {};
  for (const [code, count] of activos) {
    const ratio = count / max;
    resultado[code] = ratio >= 0.75 ? 3 : ratio >= 0.4 ? 2 : 1;
  }
  return resultado;
}

/** Traduce respuestas situacionales a intereses válidos del catálogo CSV. */
export function interesesSituacionalesEnTexto(texto: string): string[] {
  const t = ` ${normalizar(texto).replace(/[^a-z0-9ñ]+/g, ' ')} `;
  const encontrados = new Set(interesesEnTexto(texto));
  for (const [re, tags] of SITUACIONAL_A_INTERESES) {
    if (re.test(t)) {
      for (const tag of tags) encontrados.add(tag);
    }
  }
  return [...encontrados];
}

/** Señales acumuladas de toda la conversación del estudiante para RIASEC + Autoeficacia. */
export function senalesDesdeConversacion(
  messages: ChatMessage[],
  perfil?: PerfilEstudiante
): ScoringSignals {
  const userText = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('. ');
  const base: ScoringSignals = perfil ? senalesDesdePerfil(perfil) : { intereses: [] };
  const deTexto = preferenciaDesdeTexto(userText);
  const intereses = [...new Set([...base.intereses, ...interesesSituacionalesEnTexto(userText)])];
  const riasecTexto = riasecEnTexto(userText);
  const riasecCombinado: Partial<Record<RiasecCode, number>> = { ...(base.riasec ?? {}) };
  for (const code of ['R', 'I', 'A', 'S', 'E', 'C'] as const) {
    const val = Math.max(riasecCombinado[code] ?? 0, riasecTexto[code] ?? 0);
    if (val > 0) riasecCombinado[code] = Math.min(3, val);
  }
  const riasecFinal = Object.keys(riasecCombinado).length > 0
    ? riasecCombinado
    : riasecDesdeIntereses(intereses, CARRERAS);

  return {
    ...base,
    intereses,
    riasec: riasecFinal,
    preferenciaDuracion:
      deTexto.preferenciaDuracion !== 'indiferente' ? deTexto.preferenciaDuracion : base.preferenciaDuracion,
    soloPublicaOBeca: base.soloPublicaOBeca || deTexto.soloPublicaOBeca,
  };
}

/** Porcentajes 0..100 por cada código RIASEC para la brújula visual del chat. */
export function riasecPorcentajes(
  messages: ChatMessage[],
  perfil?: PerfilEstudiante
): Record<RiasecCode, number> {
  const userText = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('. ');
  const t = ` ${normalizar(userText).replace(/[^a-z0-9ñ]+/g, ' ')} `;
  const baseRiasec = perfil ? senalesDesdePerfil(perfil).riasec ?? {} : {};
  const scores: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const code of ['R', 'I', 'A', 'S', 'E', 'C'] as const) {
    let hits = (baseRiasec[code] ?? 0) * 1.2;
    for (const pattern of RIASEC_PATTERNS[code]) {
      const global = new RegExp(pattern.source, 'g');
      const matches = t.match(global);
      if (matches) hits += Math.min(3, matches.length);
    }
    scores[code] = Math.min(100, Math.round((hits / 4.5) * 100));
  }
  return scores;
}

/** Señales deterministas a partir de un perfil ficticio (datos del CSV de perfiles). */
export function senalesDesdePerfil(perfil: PerfilEstudiante): ScoringSignals {
  const intereses = [...new Set([...perfil.intereses, ...perfil.fortalezas].flatMap(interesesEnTexto))];
  const { preferenciaDuracion, soloPublicaOBeca } = preferenciaDesdeTexto(perfil.preferencia);
  return {
    intereses,
    riasec: riasecDesdeIntereses(intereses, CARRERAS),
    notas: perfil.notas,
    presupuestoMensualSoles: perfil.presupuestoMensualSoles,
    preferenciaDuracion,
    soloPublicaOBeca,
  };
}

/** Resumen del perfil para el prompt del agente (datos ficticios, nunca reales). */
export function describirPerfil(perfil: PerfilEstudiante): string {
  const notas = Object.entries(perfil.notas)
    .map(([curso, nota]) => `${curso}: ${nota}`)
    .join(', ');
  return [
    `Perfil ficticio ${perfil.id}: ${perfil.edad} años, ${perfil.grado}, ${perfil.ciudad}.`,
    `Intereses: ${perfil.intereses.join(', ')}. Fortalezas: ${perfil.fortalezas.join(', ')}.`,
    `Notas: ${notas}.`,
    `Presupuesto mensual familiar: S/ ${perfil.presupuestoMensualSoles}.`,
    `Preferencia: ${perfil.preferencia}. Preocupación: ${perfil.preocupacion}.`,
  ].join('\n');
}
