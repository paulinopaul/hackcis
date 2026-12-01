import { CARRERAS_BASE } from './carreras.generated';
import { EDITORIAL_BLOQUE_1 } from './editorial/bloque-1';
import { EDITORIAL_BLOQUE_2 } from './editorial/bloque-2';
import { EDITORIAL_BLOQUE_3 } from './editorial/bloque-3';
import { EDITORIAL_BLOQUE_4 } from './editorial/bloque-4';
import type { Carrera, CarreraEditorial, CarreraId } from '@/domain/vocational/types';

const EDITORIAL_BY_ID: Record<CarreraId, CarreraEditorial> = {
  ...EDITORIAL_BLOQUE_1,
  ...EDITORIAL_BLOQUE_2,
  ...EDITORIAL_BLOQUE_3,
  ...EDITORIAL_BLOQUE_4,
};

export const CARRERAS: readonly Carrera[] = CARRERAS_BASE.map((base) => {
  const editorial = EDITORIAL_BY_ID[base.id];
  if (!editorial) {
    throw new Error(`Falta contenido editorial para la carrera ${base.id} (${base.nombre})`);
  }
  return {
    ...base,
    ...editorial,
  };
});

export const CARRERAS_BY_ID: Record<CarreraId, Carrera> = Object.fromEntries(
  CARRERAS.map((c) => [c.id, c])
) as Record<CarreraId, Carrera>;

export const CARRERAS_BY_SLUG: Record<string, Carrera> = Object.fromEntries(
  CARRERAS.map((c) => [c.slug, c])
);

export function getCarreraBySlug(slug: string): Carrera | undefined {
  return CARRERAS_BY_SLUG[slug];
}

export function getCarreraById(id: CarreraId): Carrera {
  return CARRERAS_BY_ID[id];
}
