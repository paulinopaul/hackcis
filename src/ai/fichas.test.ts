import { describe, expect, it } from 'vitest';
import { CARRERAS, CARRERAS_BY_ID } from '@/data/carreras';
import { buscarCarreraPorTexto, toFicha } from './fichas';
import { consultarFichaCarrera, type AgentContext } from './tools';

const contexto = (): AgentContext => ({ preguntasHechas: 0, fichasConsultadas: new Map() });

describe('buscarCarreraPorTexto', () => {
  it('resuelve las 40 carreras por ID, en mayúsculas o minúsculas', () => {
    for (const carrera of CARRERAS) {
      expect(buscarCarreraPorTexto(carrera.id)?.id, carrera.id).toBe(carrera.id);
      expect(buscarCarreraPorTexto(carrera.id.toLowerCase())?.id, carrera.id).toBe(carrera.id);
    }
  });

  it('resuelve las 40 carreras por slug exacto', () => {
    for (const carrera of CARRERAS) {
      expect(buscarCarreraPorTexto(carrera.slug)?.id, carrera.slug).toBe(carrera.id);
    }
  });

  it('resuelve las 40 carreras por nombre exacto, con o sin tildes y en minúsculas', () => {
    for (const carrera of CARRERAS) {
      expect(buscarCarreraPorTexto(carrera.nombre)?.id, carrera.nombre).toBe(carrera.id);
      expect(buscarCarreraPorTexto(carrera.nombre.toLowerCase())?.id, carrera.nombre).toBe(carrera.id);
      expect(buscarCarreraPorTexto(carrera.nombre.toUpperCase())?.id, carrera.nombre).toBe(carrera.id);
    }
  });

  it('resuelve nombres parciales y alias curados de todo el catálogo', () => {
    const casos: Array<[string, string]> = [
      ['sistemas', 'C01'],
      ['datos', 'C02'],
      ['software', 'C27'],
      ['ciber', 'C04'],
      ['electrónica', 'C05'],
      ['industrial', 'C06'],
      ['civil', 'C07'],
      ['mecánica', 'C08'],
      ['ambiental', 'C09'],
      ['minería', 'C10'],
      ['medicina', 'C11'],
      ['enfermería', 'C12'],
      ['psicología', 'C13'],
      ['odontología', 'C14'],
      ['nutrición', 'C15'],
      ['administración', 'C16'],
      ['contabilidad', 'C17'],
      ['economía', 'C18'],
      ['marketing', 'C19'],
      ['negocios', 'C20'],
      ['derecho', 'C21'],
      ['comunicación', 'C22'],
      ['educación', 'C23'],
      ['trabajo social', 'C24'],
      ['arquitectura', 'C25'],
      ['diseño gráfico', 'C26'],
      ['redes', 'C28'],
      ['nube', 'C28'],
      ['soporte', 'C29'],
      ['web', 'C30'],
      ['automatización', 'C31'],
      ['mecatrónica', 'C32'],
      ['electricidad', 'C33'],
      ['enfermería técnica', 'C34'],
      ['gastronomía', 'C35'],
      ['administración de empresas', 'C36'],
      ['contabilidad técnica', 'C37'],
      ['logística', 'C38'],
      ['publicidad', 'C39'],
      ['turismo', 'C40'],
    ];
    for (const [consulta, id] of casos) {
      expect(buscarCarreraPorTexto(consulta)?.id, consulta).toBe(id);
    }
  });

  it('desempata de forma determinista cuando dos carreras comparten una palabra', () => {
    // "software" aparece en C03 y C27; el alias curado y el desempate estable eligen C27.
    const primera = buscarCarreraPorTexto('software')?.id;
    expect(primera).toBe('C27');
    expect(buscarCarreraPorTexto('software')?.id).toBe(primera);
  });

  it('devuelve undefined para texto sin relación con el catálogo', () => {
    expect(buscarCarreraPorTexto('quiero ser futbolista profesional')).toBeUndefined();
    expect(buscarCarreraPorTexto('me gusta la pizza')).toBeUndefined();
    expect(buscarCarreraPorTexto('')).toBeUndefined();
    expect(buscarCarreraPorTexto('   ')).toBeUndefined();
  });
});

describe('toFicha enriquecida', () => {
  it('llena área, cursos, gastos extra, temas clave y un día desde el CSV y la editorial', () => {
    const ficha = toFicha(CARRERAS_BY_ID.C35);
    expect(ficha.area).toBe('Servicios');
    expect(ficha.cursosRelacionados?.length).toBeGreaterThan(0);
    expect(ficha.gastosExtra?.join(' ')).toContain('insumos');
    expect(ficha.temasClave).toHaveLength(3);
    expect(ficha.unDia).toHaveLength(3);
  });

  it('marca gastos extra solo cuando los requisitos del CSV los mencionan', () => {
    expect(toFicha(CARRERAS_BY_ID.C01).gastosExtra).toEqual([]);
    expect(toFicha(CARRERAS_BY_ID.C14).gastosExtra?.join(' ')).toContain('instrumental');
  });
});

describe('consultar_ficha_carrera con texto libre', () => {
  it('resuelve un nombre parcial y devuelve los datos enriquecidos', () => {
    const ctx = contexto();
    const res = consultarFichaCarrera.run({ slug: 'mecatrónica' }, ctx);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value['id']).toBe('C32');
      expect(Array.isArray(res.value['gastosExtra'])).toBe(true);
      expect(Array.isArray(res.value['riasecCodes'])).toBe(true);
      expect(Array.isArray(res.value['cursosRelacionados'])).toBe(true);
      expect(Array.isArray(res.value['temasClave'])).toBe(true);
      expect(Array.isArray(res.value['unDia'])).toBe(true);
    }
    // La ficha queda registrada por el id resuelto (no por el texto de entrada).
    expect(ctx.fichasConsultadas.has('C32')).toBe(true);
  });

  it('resuelve también por ID y por slug', () => {
    expect(consultarFichaCarrera.run({ slug: 'C11' }, contexto()).ok).toBe(true);
    expect(consultarFichaCarrera.run({ slug: 'ingenieria-de-software' }, contexto()).ok).toBe(true);
  });

  it('devuelve un error accionable cuando ninguna carrera coincide', () => {
    const res = consultarFichaCarrera.run({ slug: 'astronáutica' }, contexto());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toMatch(/no encontré/i);
      expect(res.error).toMatch(/C01|nombre|slug/i);
    }
  });
});
