/**
 * Fichas de carrera construidas SOLO desde manantial-carreras.csv
 * (vía carreras.generated.ts). El modelo nunca escribe cifras: las
 * duraciones, pensiones, requisitos y salidas laborales vienen de aquí.
 */
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { formatPensionRange } from '@/domain/vocational/formatters';
import type { CarreraBase, CarreraId } from '@/domain/vocational/types';
import type { FichaCarrera } from './schemas';

const BASE_BY_ID = new Map<string, CarreraBase>(CARRERAS_BASE.map((c) => [c.id, c]));
const BASE_BY_SLUG = new Map<string, CarreraBase>(CARRERAS_BASE.map((c) => [c.slug, c]));

export function getCarreraBaseById(id: string): CarreraBase | undefined {
  return BASE_BY_ID.get(id);
}

export function getCarreraBaseBySlug(slug: string): CarreraBase | undefined {
  return BASE_BY_SLUG.get(slug);
}

export function toFicha(carrera: CarreraBase): FichaCarrera {
  return {
    id: carrera.id,
    slug: carrera.slug as FichaCarrera['slug'],
    nombre: carrera.nombre,
    tipo: carrera.tipo,
    duracionAnios: carrera.duracionAnios,
    pensionMinSoles: carrera.pensionMinSoles,
    pensionMaxSoles: carrera.pensionMaxSoles,
    pensionTexto: formatPensionRange(carrera),
    requisitos: [...carrera.requisitos],
    salidasLaborales: [...carrera.salidasLaborales],
  };
}

export function fichaById(id: CarreraId | string): FichaCarrera {
  const carrera = getCarreraBaseById(id);
  if (!carrera) throw new Error(`Carrera desconocida: ${id}`);
  return toFicha(carrera);
}

export function fichaBySlug(slug: string): FichaCarrera {
  const carrera = getCarreraBaseBySlug(slug);
  if (!carrera) throw new Error(`Carrera desconocida: ${slug}`);
  return toFicha(carrera);
}
