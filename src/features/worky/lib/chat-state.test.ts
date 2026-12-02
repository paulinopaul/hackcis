import { describe, expect, it } from 'vitest';
import { estadoInicialChat, limpiarChat, mensajeDeUsuario, metaConPrivacidad } from './chat-state';

describe('chat-state', () => {
  it('estadoInicialChat starts empty', () => {
    expect(estadoInicialChat()).toEqual({
      messages: [],
      pregunta: null,
      recomendaciones: null,
      meta: null,
    });
  });

  it('limpiarChat resets every field to the initial state', () => {
    const state = limpiarChat();

    expect(state.messages).toEqual([]);
    expect(state.pregunta).toBeNull();
    expect(state.recomendaciones).toBeNull();
    expect(state.meta).toBeNull();
    expect(state).toEqual(estadoInicialChat());
  });

  it('redacts PII before a user turn enters visible state or the request', () => {
    const { message, piiDetectada } = mensajeDeUsuario('Me llamo Lucas, DNI 71234567, cel 987654321, lucas@mail.com');

    expect(piiDetectada).toBe(true);
    expect(message.role).toBe('user');
    expect(message.content).not.toContain('71234567');
    expect(message.content).not.toContain('987654321');
    expect(message.content).not.toContain('lucas@mail.com');
    expect(message.content).toContain('[NOMBRE]');
    expect(message.content).toContain('[DNI]');
    expect(message.content).toContain('[TELÉFONO]');
    expect(message.content).toContain('[CORREO]');
  });

  it('keeps a budget amount and a duration intact while trimming', () => {
    const clean = mensajeDeUsuario('  Mi familia puede pagar S/ 800 y son 3 años  ');
    expect(clean.message.content).toBe('Mi familia puede pagar S/ 800 y son 3 años');
    expect(clean.piiDetectada).toBe(false);
  });

  it('announces locally-detected PII even when the server saw none', () => {
    const meta = { source: 'model' as const, latencyMs: 10, toolCalls: [] };

    expect(metaConPrivacidad(meta, true)).toMatchObject({ privacidadProtegida: true });
    expect(metaConPrivacidad(meta, false)).toBe(meta);
    const already = { ...meta, privacidadProtegida: true };
    expect(metaConPrivacidad(already, true)).toBe(already);
  });

  it('returns a fresh copy so a cleared state never leaks between conversations', () => {
    const first = limpiarChat();
    first.messages.push({ role: 'user', content: 'Hola' });

    expect(limpiarChat().messages).toEqual([]);
    expect(limpiarChat()).not.toBe(first);
  });
});
