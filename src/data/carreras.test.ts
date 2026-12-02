import { describe, expect, it } from 'vitest';
import { CARRERAS, CARRERAS_BY_ID, getCarreraBySlug } from './carreras';
import { PERFILES, getPerfilById } from './perfiles';
import { formatPensionRange, getCarreraAssets } from '@/domain/vocational/formatters';
import { resolveCareerThemeCssVars } from '@/domain/vocational/themes';

describe('Etapa 0 — Contratos de datos de Worky', () => {
  it('carga exactamente las 40 carreras del CSV con slugs únicos sin tildes ni espacios', () => {
    expect(CARRERAS).toHaveLength(40);
    const slugs = new Set(CARRERAS.map((c) => c.slug));
    expect(slugs.size).toBe(40);

    for (const carrera of CARRERAS) {
      expect(carrera.slug).toMatch(/^[a-z0-9-]+$/);
      expect(carrera.riasecCodes.length).toBeGreaterThanOrEqual(2);
      expect(carrera.riasecCodes.length).toBeLessThanOrEqual(3);
      expect(getCarreraBySlug(carrera.slug)?.id).toBe(carrera.id);
    }
  });

  it('garantiza rutas de 4 WebP y 2 MP3 y temática visual válida por cada carrera', () => {
    for (const carrera of CARRERAS) {
      const assets = getCarreraAssets(carrera.slug);
      expect(assets.card).toBe(`/assets/carreras/${carrera.slug}/card.webp`);
      expect(assets.heroIsometrico).toBe(`/assets/carreras/${carrera.slug}/hero-isometrico.webp`);
      expect(assets.escenaDia).toBe(`/assets/carreras/${carrera.slug}/escena-dia.webp`);
      expect(assets.escenaEstudio).toBe(`/assets/carreras/${carrera.slug}/escena-estudio.webp`);
      expect(assets.escenaFamilia).toBe(`/assets/carreras/${carrera.slug}/escena-familia.webp`);
      expect(assets.momentoUno).toBe(`/assets/carreras/${carrera.slug}/dia-1.webp`);
      expect(assets.momentoDos).toBe(`/assets/carreras/${carrera.slug}/dia-2.webp`);
      expect(assets.momentoTres).toBe(`/assets/carreras/${carrera.slug}/dia-3.webp`);
      expect(assets.audioResumen).toBe(`/assets/carreras/${carrera.slug}/audio-resumen.mp3`);
      expect(assets.audioDia).toBe(`/assets/carreras/${carrera.slug}/audio-dia.mp3`);

      const vars = resolveCareerThemeCssVars(carrera.visualTheme);
      expect(vars['--career-bg']).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(vars['--career-accent']).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('formatea correctamente pensiones S/ 0 como opción pública/beca', () => {
    expect(formatPensionRange(CARRERAS_BY_ID.C01)).toContain('opción pública/beca');
    expect(formatPensionRange(CARRERAS_BY_ID.C03)).toBe('Entre S/ 900 y S/ 2,500/mes');
  });

  it('carga exactamente los 10 perfiles ficticios P01..P10', () => {
    expect(PERFILES).toHaveLength(10);
    expect(getPerfilById('P01')?.ciudad).toBe('Lima');
    expect(getPerfilById('P09')?.presupuestoMensualSoles).toBe(300);
  });
});
