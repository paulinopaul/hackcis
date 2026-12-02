import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { getCarreraById } from '@/data/carreras';
import { CareerDayJourney } from './CareerDayJourney';

function markup(motionOff: boolean) {
  return renderToStaticMarkup(
    <CareerDayJourney career={getCarreraById('C28')} motionOff={motionOff} saved={false}
      onBack={() => {}} onTab={() => {}} onResults={() => {}} onSave={() => {}} />
  );
}

describe('C28 career journey', () => {
  it('opens directly into the lab and keeps the three ordered steps and reflection in the HTML', () => {
    const html = markup(false);
    expect(html).toContain('El aula se queda sin internet');
    expect(html).toContain('Aula de cómputo');
    expect([...html.matchAll(/data-journey-step="([^"]+)"/g)].map((match) => match[1]))
      .toEqual(['compare', 'trace', 'verify']);
    expect(html).toContain('Para conversar en familia');
    expect(html).toContain(AVISO_ORIENTACION);
    expect(html).toContain('Qué aprenderás');
    expect(html).toContain('Información para tu familia');
  });

  it('keeps sound manual and motion optional without hiding the task or its outcome', () => {
    const html = markup(true);
    expect(html).toContain('data-motion="off"');
    expect(html).toContain('data-journey-stage="compare"');
    expect(html).toContain('/assets/carreras/redes-y-computacion-en-la-nube/audio-dia.mp3');
    expect(html).toMatch(/<audio[^>]+preload="none"/);
    expect(html).not.toMatch(/\bautoplay\b/i);
    expect(html).toContain('Leer la narración');
    expect(html).toContain('la clase puede volver a abrir sus tareas');
  });
});
