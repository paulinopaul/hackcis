import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { fichaById } from '@/ai/fichas';
import { getCarreraById } from '@/data/carreras';
import type { CareerAnswerResponse } from '@/features/worky/lib/chat-client';
import { CareerMiniChat } from './CareerMiniChat';

const hooks = vi.hoisted(() => ({ states: [] as unknown[], state: 0 }));
vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  useState: (initial: unknown) => {
    const index = hooks.state++;
    if (!(index in hooks.states)) {
      hooks.states[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
    }
    return [
      hooks.states[index],
      (value: unknown) => {
        hooks.states[index] =
          typeof value === 'function'
            ? (value as (current: unknown) => unknown)(hooks.states[index])
            : value;
      },
    ];
  },
}));
afterEach(() => {
  hooks.states.length = 0;
  hooks.state = 0;
});

const career = getCarreraById('C27');
const answer: CareerAnswerResponse = {
  type: 'respuesta_carrera',
  carreraId: career.id,
  respuesta: { texto: 'Desarrollo de Software dura 3 años y se estudia con práctica.' },
  ficha: fichaById(career.id),
  aviso: AVISO_ORIENTACION,
  meta: { source: 'fallback', latencyMs: 11, toolCalls: [], privacidadProtegida: true },
};

function renderWithAnswer() {
  // useState order: messages, draft, loading, error, answer.
  hooks.states = [[], '', false, '', answer];
  hooks.state = 0;
  return renderToStaticMarkup(<CareerMiniChat career={career} />);
}

function renderInitial() {
  hooks.states = [];
  hooks.state = 0;
  return renderToStaticMarkup(<CareerMiniChat career={career} />);
}

function renderCompactWithAnswer() {
  hooks.states = [[], '', false, '', answer];
  hooks.state = 0;
  return renderToStaticMarkup(<CareerMiniChat career={career} compact />);
}

describe('CareerMiniChat', () => {
  it('keeps the curated quick replies and the question input', () => {
    const html = renderInitial();

    for (const question of career.preguntasSugeridasMiniChat) {
      expect(html).toContain(question);
    }
    expect(html).toContain('Tu pregunta sobre esta carrera');
    expect(html).toContain('Preguntar');
    expect(html).not.toContain('Datos oficiales a la mano');
  });

  it('renders the official cards, the seal and the clear action after an answer', () => {
    const html = renderWithAnswer();

    expect(html).toContain('Datos oficiales a la mano');
    expect(html).toContain(answer.ficha.pensionTexto);
    expect(html).toContain('Se redactaron datos personales antes de enviarlos');
    expect(html).toContain('Limpiar conversación');
    expect(html).toContain(answer.respuesta.texto);
  });

  it('drops the technical telemetry from the standard view', () => {
    const html = renderWithAnswer();
    const text = html.replace(/<[^>]+>/g, ' ');

    for (const jargon of [
      'Ollama',
      'Modo respaldo',
      'determinista',
      'timeout del modelo',
      'servicio de orientación',
    ]) {
      expect(text).not.toContain(jargon);
    }
    expect(text).not.toMatch(/\bms\b/);
    expect(html).toContain('Datos oficiales a la mano');
    expect(html).toContain('Se redactaron datos personales antes de enviarlos');
  });

  it('compacts the floating chat with practical chips and collapsible official data', () => {
    const html = renderCompactWithAnswer();

    expect(html).toContain('<details');
    expect(html).toContain('<summary');
    // The summary labels the block; the inner card must not repeat it.
    expect(html.match(/Datos oficiales a la mano/g)).toHaveLength(1);
    expect(html).toContain('¿Qué gastos extra tiene?');
    expect(html).toContain('¿Cómo es un día ahí?');
    for (const question of career.preguntasSugeridasMiniChat) {
      expect(html).toContain(question);
    }

    const text = html.replace(/<[^>]+>/g, ' ');
    for (const jargon of ['Ollama', 'Modo respaldo', 'determinista', 'timeout del modelo']) {
      expect(text).not.toContain(jargon);
    }
    expect(text).not.toMatch(/\bms\b/);
  });
});
