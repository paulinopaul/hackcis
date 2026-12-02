/**
 * ⚠️ VERSIÓN PROVISIONAL DEL PRE-SCORING ⚠️
 *
 * El dueño de `src/domain/vocational/scoring.ts` es el rol "Datos y lógica".
 * Este archivo existe solo para que el agente funcione mientras tanto.
 * Interfaz acordada (no cambiarla sin avisar a backend):
 *
 *   scoreCarreras(signals: ScoringSignals, carreras: readonly Carrera[]): CarreraScore[]
 *
 * Cuando exista scoring.ts con esta misma firma, basta con cambiar el import
 * en src/ai/tools.ts y src/ai/fallback-service.ts, y borrar este archivo.
 *
 * Puntaje 0–100 (PLAN.md §2.1, con ajustes):
 *   - afinidad      0–50  intereses del CSV (0–30) + RIASEC (0–20)
 *   - rendimiento   0–20  notas AD/A/B/C en cursos relacionados (nunca punitivo)
 *   - economia      0–18  presupuesto mensual vs pensión de referencia
 *   - duracion      0–12  preferencia corta / larga / indiferente
 */
import { formatPensionRange } from '@/domain/vocational/formatters';
import type {
  Carrera,
  CarreraId,
  CursoEscolar,
  NotaPeru,
  RiasecCode,
} from '@/domain/vocational/types';

export type PreferenciaDuracion = 'corta' | 'larga' | 'indiferente';

export interface ScoringSignals {
  /** Peso 0–3 por código RIASEC. Si está vacío se deriva de los intereses. */
  riasec?: Partial<Record<RiasecCode, number>>;
  /** Intereses en el vocabulario exacto de `intereses_afines` del CSV. */
  intereses: string[];
  notas?: Partial<Record<CursoEscolar, NotaPeru>>;
  presupuestoMensualSoles?: number;
  preferenciaDuracion?: PreferenciaDuracion;
  /** Solo puede estudiar en opción pública o con beca. */
  soloPublicaOBeca?: boolean;
}

export interface CarreraScore {
  carreraId: CarreraId;
  slug: string;
  total: number;
  desglose: { afinidad: number; rendimiento: number; economia: number; duracion: number };
  interesesCoincidentes: string[];
  /** Frases cortas, con cifras tomadas solo del CSV. */
  motivos: string[];
}

const RIASEC: readonly RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];
const NOTA_VALOR: Record<NotaPeru, number> = { AD: 1, A: 0.8, B: 0.55, C: 0.3 };
const PESO_POSICION = [3, 2, 1];

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Deriva pesos RIASEC (3/2/1) a partir de los intereses, usando las carreras que los comparten. */
export function riasecDesdeIntereses(
  intereses: string[],
  carreras: readonly Carrera[]
): Partial<Record<RiasecCode, number>> {
  const acumulado: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const carrera of carreras) {
    const coincide = carrera.interesesAfines.some((i) => intereses.includes(i));
    if (!coincide) continue;
    carrera.riasecCodes.forEach((code, idx) => {
      acumulado[code] += PESO_POSICION[idx];
    });
  }
  const top = RIASEC.filter((c) => acumulado[c] > 0)
    .sort((a, b) => acumulado[b] - acumulado[a])
    .slice(0, 3);
  return Object.fromEntries(top.map((code, idx) => [code, PESO_POSICION[idx]]));
}

function puntajeRiasec(riasec: Partial<Record<RiasecCode, number>>, carrera: Carrera): number {
  const pesos = RIASEC.map((c) => riasec[c] ?? 0).sort((a, b) => b - a);
  const maximo = pesos.slice(0, 3).reduce((acc, w, idx) => acc + w * PESO_POSICION[idx], 0);
  if (maximo === 0) return 0;
  const punto = carrera.riasecCodes.reduce(
    (acc, code, idx) => acc + (riasec[code] ?? 0) * PESO_POSICION[idx],
    0
  );
  return 20 * Math.min(1, punto / maximo);
}

function puntajeRendimiento(notas: ScoringSignals['notas'], carrera: Carrera): number {
  const valores = carrera.cursosRelacionados
    .map((curso) => notas?.[curso])
    .filter((n): n is NotaPeru => Boolean(n))
    .map((n) => NOTA_VALOR[n]);
  if (valores.length === 0) return 12; // sin notas: neutral
  return 20 * (valores.reduce((a, b) => a + b, 0) / valores.length);
}

function puntajeEconomia(signals: ScoringSignals, carrera: Carrera): { pts: number; motivo?: string } {
  const { pensionMinSoles: min, pensionMaxSoles: max } = carrera;
  // Los motivos siempre dicen que la pensión es lo que se PAGA por estudiar (nunca un sueldo).
  const pension = `pensión que se paga por estudiar: ${formatPensionRange(carrera)}`;
  if (signals.soloPublicaOBeca) {
    return min === 0
      ? { pts: 18, motivo: `Tiene opción pública o beca (${pension})` }
      : { pts: 2, motivo: `No figura opción pública en el dato de referencia (${pension})` };
  }
  const b = signals.presupuestoMensualSoles;
  if (b === undefined) return { pts: 12 };
  if (b >= max) return { pts: 18, motivo: `Lo que se paga por estudiar entra en el presupuesto (${pension})` };
  if (min === 0) return { pts: 14, motivo: `Hay opción pública o beca (${pension})` };
  if (b >= min) return { pts: 15, motivo: `El presupuesto alcanza para pagar parte de las opciones de estudio (${pension})` };
  return { pts: 2 + 4 * (b / min), motivo: `Lo que se paga por estudiar supera el presupuesto (${pension})` };
}

function puntajeDuracion(pref: PreferenciaDuracion | undefined, carrera: Carrera): number {
  if (pref === 'corta') return carrera.duracionAnios <= 3 ? 12 : 4;
  if (pref === 'larga') return carrera.duracionAnios >= 5 ? 12 : 5;
  return 8;
}

export function scoreCarreras(signals: ScoringSignals, carreras: readonly Carrera[]): CarreraScore[] {
  const riasec =
    signals.riasec && Object.values(signals.riasec).some((v) => (v ?? 0) > 0)
      ? signals.riasec
      : riasecDesdeIntereses(signals.intereses, carreras);

  return carreras
    .map((carrera) => {
      const interesesCoincidentes = carrera.interesesAfines.filter((i) => signals.intereses.includes(i));
      const afinidad = 30 * Math.min(1, interesesCoincidentes.length / 2) + puntajeRiasec(riasec, carrera);
      const rendimiento = puntajeRendimiento(signals.notas, carrera);
      const economia = puntajeEconomia(signals, carrera);
      const duracion = puntajeDuracion(signals.preferenciaDuracion, carrera);

      const motivos: string[] = [];
      if (interesesCoincidentes.length > 0) motivos.push(`Coincide con sus intereses: ${interesesCoincidentes.join(', ')}`);
      if (economia.motivo) motivos.push(economia.motivo);
      motivos.push(`${carrera.tipo} de ${carrera.duracionAnios} años`);

      return {
        carreraId: carrera.id,
        slug: carrera.slug,
        total: round1(afinidad + rendimiento + economia.pts + duracion),
        desglose: {
          afinidad: round1(afinidad),
          rendimiento: round1(rendimiento),
          economia: round1(economia.pts),
          duracion: round1(duracion),
        },
        interesesCoincidentes,
        motivos,
      };
    })
    .sort((a, b) => b.total - a.total || a.carreraId.localeCompare(b.carreraId));
}
