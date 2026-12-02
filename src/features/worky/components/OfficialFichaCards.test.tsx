import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { fichaById } from '@/ai/fichas';
import { OfficialFichaCards } from './OfficialFichaCards';

const base = fichaById('C27');

const enriched = {
  ...base,
  pensionTexto: 'Desde S/ 0 (opción pública/beca) hasta S/ 900/mes',
  gastosExtra: ['Laptop propia', 'Examen médico'],
  cursosRelacionados: ['Matemática', 'Inglés'],
  temasClave: ['Lógica de programación', 'Bases de datos'],
  unDia: ['Revisar tareas', 'Escribir código', 'Probar la aplicación'],
};

const render = (props: Parameters<typeof OfficialFichaCards>[0]) =>
  renderToStaticMarkup(OfficialFichaCards(props));

describe('OfficialFichaCards', () => {
  it('shows every enriched field under the official data heading', () => {
    const html = render({ ficha: enriched });

    expect(html).toContain('Datos oficiales a la mano');
    expect(html).toContain('Duración');
    expect(html).toContain('3 años');
    expect(html).toContain('Pensión mensual');
    expect(html).toContain('Desde S/ 0 (opción pública/beca) hasta S/ 900/mes');
    expect(html).toContain('Gastos extra / requisitos');
    expect(html).toContain('Laptop propia');
    expect(html).toContain('Secundaria completa');
    expect(html).toContain('Materias del colegio');
    expect(html).toContain('Matemática');
    expect(html).toContain('Temas clave');
    expect(html).toContain('Lógica de programación');
    expect(html).toContain('Salidas laborales');
    expect(html).toContain('Programación');
  });

  it('keeps requirements visible when no extra cost was detected', () => {
    // C27 has requirements but no extracted extra cost: the family still needs them.
    const html = render({
      ficha: { ...base, gastosExtra: [], cursosRelacionados: [], temasClave: [], unDia: [] },
    });

    expect(html).toContain('Gastos extra / requisitos');
    expect(html).toContain('Secundaria completa');
    expect(html).not.toContain('Materias del colegio');
    expect(html).not.toContain('Temas clave');
  });

  it('omits the whole optional block when neither extra costs nor requirements exist', () => {
    const html = render({ ficha: { ...base, gastosExtra: [], requisitos: [] } });

    expect(html).toContain('Duración');
    expect(html).toContain('Pensión mensual');
    expect(html).toContain('Salidas laborales');
    expect(html).not.toContain('Gastos extra / requisitos');
  });

  it('keeps the compact variant marked in the markup', () => {
    expect(render({ ficha: enriched, variant: 'compact' })).toContain('is-compact');
    expect(render({ ficha: enriched })).not.toContain('is-compact');
  });
});
