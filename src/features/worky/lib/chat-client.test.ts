import { describe, expect, it, vi } from 'vitest';
import { AVISO_ORIENTACION } from '@/ai/schemas';
import { fichaById, fichaBySlug } from '@/ai/fichas';
import {
  ChatClientError,
  fetchAiStatus,
  requestCareerAnswer,
  requestDiscoveryTurn,
  type Fetcher,
} from './chat-client';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

const meta = { source: 'fallback' as const, model: 'determinista', latencyMs: 12, toolCalls: [] };

const pregunta = {
  type: 'pregunta' as const,
  pregunta: {
    numeroPregunta: 2,
    pregunta: '¿Qué te gusta hacer un sábado libre?',
    opcionesRapidas: ['Armar algo', 'Crear en la compu', 'Ayudar a alguien'],
    esRestriccionPractica: false,
  },
  aviso: AVISO_ORIENTACION,
  meta,
};

const recommendationSlugs = [
  'desarrollo-de-software',
  'ingenieria-de-sistemas',
  'redes-y-computacion-en-la-nube',
] as const;

const recomendaciones = {
  type: 'recomendaciones' as const,
  recomendaciones: {
    resumenHallazgos: 'Te gusta la tecnología y quieres empezar pronto a trabajar.',
    invitacionFamilia: 'Comparen duración, pensión y el día a día de cada opción.',
    recomendaciones: recommendationSlugs.map((slug) => ({
      slug,
      etiquetaAfinidad: 'Buen equilibrio práctico' as const,
      porQueEncaja: 'Conecta con tus intereses y tu forma de aprender.',
    })),
  },
  fichas: recommendationSlugs.map((slug) => fichaBySlug(slug)),
  aviso: AVISO_ORIENTACION,
  meta,
};

const careerAnswer = {
  type: 'respuesta_carrera' as const,
  carreraId: 'C01' as const,
  respuesta: {
    texto: 'Ingeniería de Sistemas dura 5 años y combina tecnología y lógica.',
    invitacionFamilia: 'Conversen en casa qué les atrae de esta opción.',
  },
  ficha: fichaById('C01'),
  aviso: AVISO_ORIENTACION,
  meta,
};

describe('chat-client', () => {
  it('fetchAiStatus consulta el estado sin warmup', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse({
      provider: 'ollama',
      model: 'qwen2.5:3b',
      ollamaDisponible: true,
      modeloInstalado: true,
      modeloCargado: false,
    }));

    const status = await fetchAiStatus({}, fetcher);

    expect(status).toMatchObject({ model: 'qwen2.5:3b', modeloInstalado: true });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith('/api/chat', { method: 'GET' });
  });

  it('fetchAiStatus usa warmup=1 cuando se pide', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse({
      provider: 'ollama',
      model: 'qwen3.8',
      ollamaDisponible: true,
      modeloInstalado: true,
      modeloCargado: true,
    }));

    await fetchAiStatus({ warmup: true }, fetcher);

    expect(fetcher).toHaveBeenCalledWith('/api/chat?warmup=1', { method: 'GET' });
  });

  it('requestDiscoveryTurn envía la petición y devuelve una pregunta válida', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse(pregunta));

    const result = await requestDiscoveryTurn(
      { mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }] },
      fetcher
    );

    expect(result.type).toBe('pregunta');
    expect(fetcher).toHaveBeenCalledWith('/api/chat', expect.objectContaining({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
    }));
    const body = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
    expect(body).toMatchObject({ mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }] });
  });

  it('requestDiscoveryTurn acepta recomendaciones con fichas oficiales', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse(recomendaciones));

    const result = await requestDiscoveryTurn(
      { mode: 'discovery', messages: [{ role: 'user', content: 'Quiero ver opciones' }], resultadoDirecto: true },
      fetcher
    );

    expect(result.type).toBe('recomendaciones');
    if (result.type === 'recomendaciones') {
      expect(result.recomendaciones.recomendaciones).toHaveLength(3);
      expect(result.fichas).toHaveLength(3);
    }
  });

  it('requestDiscoveryTurn convierte un 400 en ChatClientError con detalles', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse({
      type: 'error',
      error: { code: 'invalid_request', message: 'La petición no cumple el contrato.', issues: ['messages: Required'] },
    }, 400));

    await expect(requestDiscoveryTurn(
      { mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }] },
      fetcher
    )).rejects.toMatchObject({
      name: 'ChatClientError',
      status: 400,
      message: 'La petición no cumple el contrato.',
      issues: ['messages: Required'],
    });
  });

  it('requestDiscoveryTurn rechaza una respuesta que no cumple el contrato', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse({ type: 'pregunta' }));

    await expect(requestDiscoveryTurn(
      { mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }] },
      fetcher
    )).rejects.toBeInstanceOf(ChatClientError);
  });

  it('requestCareerAnswer valida la respuesta del mini-chat', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse(careerAnswer));

    const result = await requestCareerAnswer(
      { mode: 'career_qa', activeCarreraId: 'C01', messages: [{ role: 'user', content: '¿Cuánto dura?' }] },
      fetcher
    );

    expect(result.type).toBe('respuesta_carrera');
    expect(result.ficha.id).toBe('C01');
    const body = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
    expect(body).toMatchObject({ mode: 'career_qa', activeCarreraId: 'C01' });
  });

  it('requestCareerAnswer rechaza una ficha inválida', async () => {
    const fetcher = vi.fn<Fetcher>(async () => jsonResponse({ ...careerAnswer, ficha: { id: 'C99' } }));

    await expect(requestCareerAnswer(
      { mode: 'career_qa', activeCarreraId: 'C01', messages: [{ role: 'user', content: '¿Cuánto dura?' }] },
      fetcher
    )).rejects.toBeInstanceOf(ChatClientError);
  });
});
