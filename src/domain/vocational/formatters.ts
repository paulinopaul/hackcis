import type { CarreraAssetPaths, CarreraBase } from './types';

export function slugifyEs(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function hasPublicOption(carrera: Pick<CarreraBase, 'pensionMinSoles'>): boolean {
  return carrera.pensionMinSoles === 0;
}

export function formatPensionRange(
  carrera: Pick<CarreraBase, 'pensionMinSoles' | 'pensionMaxSoles'>
): string {
  const maxFormatted = carrera.pensionMaxSoles.toLocaleString('es-PE');
  if (carrera.pensionMinSoles === 0) {
    return `Desde S/ 0 (opción pública/beca) hasta S/ ${maxFormatted}/mes`;
  }
  const minFormatted = carrera.pensionMinSoles.toLocaleString('es-PE');
  return `Entre S/ ${minFormatted} y S/ ${maxFormatted}/mes`;
}

export function extractExtraCostsHint(requisitos: string[]): string[] {
  const costKeywords = ['costo', 'instrumental', 'insumos', 'uniforme', 'examen médico'];
  return requisitos.filter((req) => {
    const normalized = req.toLowerCase();
    return costKeywords.some((kw) => normalized.includes(kw));
  });
}

export function getCarreraAssets(slug: string): CarreraAssetPaths {
  const base = `/assets/carreras/${slug}`;
  return {
    card: `${base}/card.webp`,
    heroIsometrico: `${base}/hero-isometrico.webp`,
    escenaDia: `${base}/escena-dia.webp`,
    escenaEstudio: `${base}/escena-estudio.webp`,
    escenaFamilia: `${base}/escena-familia.webp`,
    momentoUno: `${base}/dia-1.webp`,
    momentoDos: `${base}/dia-2.webp`,
    momentoTres: `${base}/dia-3.webp`,
    audioResumen: `${base}/audio-resumen.mp3`,
    audioDia: `${base}/audio-dia.mp3`,
  };
}
