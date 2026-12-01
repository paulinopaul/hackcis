/**
 * Señales para el pre-scoring: vocabulario cerrado de intereses (del CSV)
 * y conversión de un perfil ficticio P01–P10 a ScoringSignals.
 */
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { CARRERAS } from '@/data/carreras';
import type { PerfilEstudiante } from '@/domain/vocational/types';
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
