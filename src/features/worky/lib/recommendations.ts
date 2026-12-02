import { CARRERAS, CARRERAS_BY_SLUG } from '@/data/carreras';
import type { Carrera } from '@/domain/vocational/types';
import type { EmitirRecomendacionesPayload } from '@/domain/vocational/types';

export interface CareerRecommendation {
  career: Carrera;
  reason: string;
}

export type PayloadRecommendationResult =
  | { ok: true; recommendations: CareerRecommendation[] }
  | { ok: false; error: string };

function normalizeText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
}

export function getMatchingSignals(signals: string[], interests: string[]) {
  return signals.filter((signal) => {
    const value = normalizeText(signal);
    return value.length > 2 && interests.some((interest) => {
      const term = normalizeText(interest);
      return value.includes(term) || term.includes(value);
    });
  });
}

export function getDemoRecommendations(signals: string[]): CareerRecommendation[] {
  const normalizedSignals = signals.map(normalizeText).filter((signal) => signal.length > 2);
  const ranked = CARRERAS.map((career) => {
    const matchedInterests = career.interesesAfines.filter((interest) => {
      const normalizedInterest = normalizeText(interest);
      return normalizedSignals.some((signal) =>
        signal.includes(normalizedInterest) || normalizedInterest.includes(signal)
      );
    });
    return { career, matchedInterests };
  }).sort((left, right) =>
    right.matchedInterests.length - left.matchedInterests.length ||
    left.career.id.localeCompare(right.career.id)
  );

  return ranked.slice(0, 3).map(({ career, matchedInterests }) => ({
    career,
    reason: matchedInterests.length
      ? `En el catálogo, esta opción se relaciona con ${matchedInterests.slice(0, 2).join(' y ')}.`
      : `Puede ampliar la comparación en el área de ${career.area}; conviene explorarla antes de descartarla.`,
  }));
}

export function mapRecommendationPayload(
  payload: EmitirRecomendacionesPayload
): PayloadRecommendationResult {
  const recommendations: CareerRecommendation[] = [];

  for (const item of payload.recomendaciones) {
    const career = CARRERAS_BY_SLUG[item.slug];
    if (!career) {
      return {
        ok: false,
        error: `El servicio de recomendaciones devolvió una carrera desconocida: "${item.slug}".`,
      };
    }
    recommendations.push({ career, reason: item.porQueEncaja });
  }

  return { ok: true, recommendations };
}
