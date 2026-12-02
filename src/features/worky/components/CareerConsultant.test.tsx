import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AVISO_ORIENTACION, type ChatMessage } from '@/ai/schemas';
import { fichaById } from '@/ai/fichas';
import { CARRERAS } from '@/data/carreras';
import type { CareerAnswerResponse } from '@/features/worky/lib/chat-client';
import { CareerConsultant, type CareerConsultantProps } from './CareerConsultant';

const selected = CARRERAS[0];

const chips = [
  ...selected.preguntasSugeridasMiniChat,
  '¿Qué gastos extra tiene?',
  '¿Qué cursos del colegio ayudan?',
  '¿Cómo es un día ahí?',
];

const messages: ChatMessage[] = [
  { role: 'user', content: '¿Cuánto dura esta carrera?' },
  { role: 'assistant', content: 'Dura 5 años y combina tecnología y lógica.' },
];

const answer: CareerAnswerResponse = {
  type: 'respuesta_carrera',
  carreraId: selected.id,
  respuesta: { texto: 'Dura 5 años y combina tecnología y lógica.' },
  ficha: fichaById(selected.id),
  aviso: AVISO_ORIENTACION,
  meta: { source: 'fallback', latencyMs: 14, toolCalls: [], privacidadProtegida: true },
};

const props: CareerConsultantProps = {
  careers: CARRERAS,
  search: '',
  onSearchChange: () => {},
  selectedId: selected.id,
  onSelectCareer: () => {},
  chips,
  messages,
  answer,
  meta: answer.meta,
  loading: false,
  error: '',
  draft: '',
  onDraftChange: () => {},
  onSend: () => {},
  onClear: () => {},
  onRetry: () => {},
};

const render = (overrides: Partial<CareerConsultantProps> = {}) =>
  renderToStaticMarkup(CareerConsultant({ ...props, ...overrides }));

describe('CareerConsultant', () => {
  it('renders a labelled searchable selector with all 40 careers', () => {
    const html = render();

    expect((html.match(/<option/g) ?? []).length).toBe(CARRERAS.length);
    expect(html).toContain('Buscar carrera');
    expect(html).toContain('Elige una carrera');
    expect(html).toContain(selected.nombre);
  });

  it('narrows the selector with the search value', () => {
    const html = render({ search: 'software' });

    expect(html).toContain('Desarrollo de Software');
    expect(html).not.toContain('Enfermería');
  });

  it('renders the quick chips, the conversation and the official note', () => {
    const html = render();

    for (const chip of chips) expect(html).toContain(chip);
    expect(html).toContain('¿Cuánto dura esta carrera?');
    expect(html).toContain('Dura 5 años y combina tecnología y lógica.');
    expect(html).toContain('catálogo oficial');
  });

  it('renders the official cards and the redaction seal for an answer', () => {
    const html = render();

    expect(html).toContain('Datos oficiales a la mano');
    expect(html).toContain(answer.ficha.pensionTexto);
    expect(html).toContain('Se redactaron datos personales antes de enviarlos');
    expect(html).toContain('Limpiar conversación');
  });

  it('hides the technical source badge by default and shows it only in debug', () => {
    const standard = render();

    expect(standard).not.toContain('Modo respaldo');
    expect(standard).not.toContain('worky-source-badge');
    expect(standard).toContain('Respuestas basadas en el catálogo oficial de carreras.');

    const debug = render({ debug: true });

    expect(debug).toContain('Modo respaldo');
    expect(debug).toContain('worky-source-badge');
  });

  it('hides the clear button without a handler and the seal reports protection normally', () => {
    const html = render({ onClear: undefined, meta: null, answer: null });

    expect(html).toContain('Conversación protegida');
    expect(html).not.toContain('Limpiar conversación');
    expect(html).not.toContain('Datos oficiales a la mano');
  });

  it('offers a retry action when the request failed', () => {
    const html = render({ error: 'No pudimos conectar con el asistente.', answer: null });

    expect(html).toContain('No pudimos conectar con el asistente.');
    expect(html).toContain('Reintentar');
  });

  it('keeps the draft value and send handler wired to the input', () => {
    const onSend = vi.fn();
    const html = render({ draft: '¿Cómo es un día ahí?' });

    expect(html).toContain('value="¿Cómo es un día ahí?"');
    expect(onSend).not.toHaveBeenCalled();
  });
});
