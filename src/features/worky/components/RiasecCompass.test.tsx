import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RiasecCompass } from './RiasecCompass';

describe('RiasecCompass', () => {
  it('renderiza el hexágono SVG, las 6 dimensiones y el resumen dominante', () => {
    const html = renderToStaticMarkup(
      <RiasecCompass
        scores={{ R: 0, I: 22, A: 67, S: 89, E: 22, C: 0 }}
        preferenceSummary="Preferencia: carrera corta (~3 años)"
      />
    );

    expect(html).toContain('Brújula activa: Social + Creativo');
    for (const label of ['Práctico (R)', 'Analítico (I)', 'Creativo (A)', 'Social (S)', 'Líder (E)', 'Organizado (C)']) {
      expect(html).toContain(label);
    }
    expect(html).toContain('<svg');
    expect(html).toContain('Preferencia: carrera corta (~3 años)');
  });
});
