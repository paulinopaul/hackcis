import { describe, expect, it } from 'vitest';
import {
  detectarAlucinacionCualitativa,
  revisarTexto,
  revisarTextoParaEstudiante,
} from './guards';

const INSTITUCIONES = [
  'PUCP',
  'UNI',
  'UNMSM',
  'UPC',
  'USIL',
  'UTEC',
  'Cayetano',
  'Senati',
  'Tecsup',
  'Toulouse',
  'ISIL',
  'Cibertec',
  'IDAT',
  'Certus',
  'Adex',
  'Le Cordon Bleu',
  'Ricardo Palma',
  'USMP',
  'San Marcos',
  'Villarreal',
];

describe('detectarAlucinacionCualitativa', () => {
  it('rechaza instituciones peruanas concretas ausentes del catálogo', () => {
    for (const nombre of INSTITUCIONES) {
      expect(detectarAlucinacionCualitativa(`Podrías estudiar en ${nombre}.`), nombre).not.toEqual([]);
    }
  });

  it('no marca menciones genéricas de universidad o instituto', () => {
    expect(
      detectarAlucinacionCualitativa('La universidad y el instituto tienen carreras distintas.')
    ).toEqual([]);
  });

  it('no marca palabras ambiguas sin pista institucional', () => {
    expect(detectarAlucinacionCualitativa('Vivo en Lima y me gusta el océano Pacífico.')).toEqual([]);
  });

  it('marca palabras ambiguas cuando la misma oración habla de instituciones', () => {
    expect(
      detectarAlucinacionCualitativa('Dicen que la universidad Católica es buena.').length
    ).toBeGreaterThan(0);
  });

  it('nunca marca la frase aprobada del catálogo', () => {
    expect(
      detectarAlucinacionCualitativa(
        'El catálogo no lista instituciones ni universidades específicas; revisen opciones licenciadas en su ciudad.'
      )
    ).toEqual([]);
  });

  it('rechaza rankings y garantías de empleo', () => {
    for (const frase of [
      'Es el primer puesto del ranking.',
      'Es la mejor universidad.',
      'Tendrás empleo asegurado.',
      'Trabajo garantizado.',
      'Prácticas pagadas aseguradas.',
    ]) {
      expect(detectarAlucinacionCualitativa(frase), frase).not.toEqual([]);
    }
  });

  it('se hereda desde revisarTextoParaEstudiante', () => {
    expect(revisarTextoParaEstudiante('Estudia en la PUCP.', new Set())).not.toEqual([]);
  });
});

describe('guardas existentes siguen igual', () => {
  it('mantiene cifras, porcentajes, órdenes y pensión', () => {
    expect(revisarTexto('Dura 5 años, hasta S/ 2,200.', new Set([5, 2200]))).toEqual([]);
    expect(revisarTexto('Encaja al 90%.', new Set())[0]).toContain('porcentajes');
    expect(revisarTexto('Debes estudiar esto.', new Set())[0]).toContain('no decide');
    expect(
      revisarTextoParaEstudiante('La pensión va hasta S/ 900.', new Set([900])).join(' ')
    ).toContain('paga por estudiar');
  });
});
