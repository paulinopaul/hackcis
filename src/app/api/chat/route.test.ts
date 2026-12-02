import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AVISO_ORIENTACION, ChatErrorResponseSchema, ChatResponseSchema } from '@/ai/schemas';
import { GET, POST } from './route';

// Las pruebas de la ruta no dependen de Ollama: usan las respuestas fijas.
beforeAll(() => {
  vi.stubEnv('WORKY_AI_PROVIDER', 'mock');
  vi.stubEnv('OLLAMA_BASE_URL', 'http://127.0.0.1:9');
});
afterAll(() => vi.unstubAllEnvs());

function post(body: unknown) {
  return POST(
    new Request('http://localhost/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );
}

describe('POST /api/chat', () => {
  it('discovery devuelve una pregunta válida con el aviso obligatorio', async () => {
    const res = await post({ mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }] });
    expect(res.status).toBe(200);
    const body = ChatResponseSchema.parse(await res.json());
    expect(body.type).toBe('pregunta');
    expect(body.aviso).toBe(AVISO_ORIENTACION);
    expect(body.meta.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it('career_qa devuelve la respuesta de la carrera pedida', async () => {
    const res = await post({
      mode: 'career_qa',
      activeCarreraId: 'C01',
      messages: [{ role: 'user', content: '¿Cuánto dura?' }],
    });
    expect(res.status).toBe(200);
    const body = ChatResponseSchema.parse(await res.json());
    expect(body.type).toBe('respuesta_carrera');
  });

  it('responde 400 con detalle si la petición no cumple el contrato', async () => {
    const res = await post({ mode: 'career_qa', activeCarreraId: 'C99', messages: [] });
    expect(res.status).toBe(400);
    const body = ChatErrorResponseSchema.parse(await res.json());
    expect(body.error.issues?.length).toBeGreaterThan(0);
  });

  it('responde 400 si el cuerpo no es JSON', async () => {
    const res = await post('esto no es json');
    expect(res.status).toBe(400);
  });

  it('GET informa el estado aunque Ollama no esté disponible', async () => {
    const res = await GET(new Request('http://localhost/api/chat'));
    expect(await res.json()).toMatchObject({ provider: 'mock', ollamaDisponible: false });
  });
});
