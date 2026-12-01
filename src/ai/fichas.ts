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

/**
 * Única forma de mencionar la pensión en textos para el estudiante: siempre
 * aclara que es lo que se PAGA por estudiar (nunca un sueldo).
 *   "La pensión, que es lo que se paga por estudiar, va desde S/ 0 (opción pública/beca) hasta S/ 900/mes."
 */
export function describirPension(ficha: Pick<FichaCarrera, 'pensionTexto'>): string {
  const rango = ficha.pensionTexto.charAt(0).toLowerCase() + ficha.pensionTexto.slice(1);
  return `La pensión, que es lo que se paga por estudiar, va ${rango}.`;
}

/** Etiqueta corta para los datos que recibe el modelo. */
export function etiquetaPension(ficha: Pick<FichaCarrera, 'pensionTexto'>): string {
  return `Pensión (lo que se PAGA por estudiar, no un sueldo): ${ficha.pensionTexto}`;
}

/**
 * Una línea de datos oficiales por carrera, escrita por el CÓDIGO (nunca por el
 * modelo), con cada cifra pegada al nombre de su carrera:
 *   "Desarrollo de Software: 3 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 900/mes."
 */
export function lineaDatosOficiales(ficha: FichaCarrera): string {
  return `${ficha.nombre}: ${ficha.duracionAnios} años; pensión (lo que se paga por estudiar): ${ficha.pensionTexto}.`;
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
