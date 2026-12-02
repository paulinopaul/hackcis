import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PrivacySeal } from './PrivacySeal';

describe('PrivacySeal', () => {
  it('keeps a single discreet line without the clear button at rest', () => {
    const html = renderToStaticMarkup(
      <PrivacySeal protegida={false} hasMessages={false} onClear={() => {}} />
    );

    expect(html).toContain('Tus datos personales no se guardan');
    expect(html).toContain('is-rest');
    expect(html).not.toContain('Conversación protegida');
    expect(html).not.toContain('Limpiar conversación');
    expect(html).not.toContain('<button');
  });

  it('shows the seal and the clear button once the conversation has messages', () => {
    const html = renderToStaticMarkup(
      <PrivacySeal protegida={false} hasMessages onClear={() => {}} />
    );

    expect(html).toContain('Conversación protegida');
    expect(html).toContain('Limpiar conversación');
    expect(html).not.toContain('is-rest');
  });

  it('reports redaction and keeps the clear button when protected', () => {
    const html = renderToStaticMarkup(
      <PrivacySeal protegida hasMessages={false} onClear={() => {}} />
    );

    expect(html).toContain('Se redactaron datos personales antes de enviarlos');
    expect(html).toContain('Limpiar conversación');
  });

  it('hides the clear button when there is no handler', () => {
    const html = renderToStaticMarkup(<PrivacySeal protegida={false} hasMessages />);

    expect(html).toContain('Conversación protegida');
    expect(html).not.toContain('Limpiar conversación');
  });
});
