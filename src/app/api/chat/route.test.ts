import { describe, expect, it } from 'vitest';
import { AVISO_ORIENTACION, ChatErrorResponseSchema, ChatResponseSchema } from '@/ai/schemas';
import { POST } from './route';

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
});
