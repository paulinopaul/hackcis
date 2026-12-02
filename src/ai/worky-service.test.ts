import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAiStatus, modelNameMatches } from './worky-service';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('modelNameMatches', () => {
  it('trata el tag :latest implícito como el mismo modelo', () => {
    expect(modelNameMatches('qwen3.8:latest', 'qwen3.8')).toBe(true);
    expect(modelNameMatches('qwen3.8', 'qwen3.8:latest')).toBe(true);
  });

  it('mantiene los tags explícitos distintos', () => {
    expect(modelNameMatches('qwen2.5:3b', 'qwen2.5:3b')).toBe(true);
    expect(modelNameMatches('qwen2.5:7b', 'qwen2.5:3b')).toBe(false);
    expect(modelNameMatches('qwen3.8', 'qwen2.5:3b')).toBe(false);
  });
});

describe('getAiStatus', () => {
  it('encuentra el modelo instalado y cargado aunque Ollama agregue :latest', async () => {
    vi.stubEnv('OLLAMA_MODEL', 'qwen3.8');
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/tags')) {
        return new Response(JSON.stringify({ models: [{ name: 'qwen3.8:latest' }] }));
      }
      if (url.endsWith('/api/ps')) {
        return new Response(JSON.stringify({ models: [{ name: 'qwen3.8:latest' }] }));
      }
      throw new Error(`fetch inesperado: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const status = await getAiStatus();

    expect(status).toMatchObject({
      provider: 'ollama',
      model: 'qwen3.8',
      ollamaDisponible: true,
      modeloInstalado: true,
      modeloCargado: true,
    });
  });

  it('sigue respondiendo un estado válido si Ollama no está disponible', async () => {
    vi.stubEnv('OLLAMA_MODEL', 'qwen2.5:3b');
    const fetchMock = vi.fn(async () => {
      throw new Error('connection refused');
    });
    vi.stubGlobal('fetch', fetchMock);

    const status = await getAiStatus();

    expect(status).toMatchObject({
      provider: 'ollama',
      model: 'qwen2.5:3b',
      ollamaDisponible: false,
      modeloInstalado: false,
      modeloCargado: false,
    });
  });
});
