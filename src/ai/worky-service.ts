/**
 * Punto de entrada del backend de IA.
 *
 * WORKY_AI_PROVIDER:
 *   - ollama   (por defecto) agente con modelo local; si falla → respaldo
 *   - fallback respaldo directo, sin modelo (demo sin GPU / sin Ollama)
 *   - mock     respuestas fijas para desarrollar el frontend
 */
import { AgentError } from './agent';
import { agentCareerQa, agentDiscovery } from './agent-service';
import { fallbackCareerQa, fallbackDiscovery } from './fallback-service';
import { createOllamaClient, ollamaConfigFromEnv, type LlmClient } from './llm';
import { mockCareerQa, mockDiscovery } from './mock-service';
import { sanitizarHistorial } from './privacy';
import type { ChatRequest, ChatResponse } from './schemas';
import { responderSiEsPreguntaDeSueldo } from './sueldos';

export type AiProvider = 'ollama' | 'fallback' | 'mock';

export function getProvider(env: NodeJS.ProcessEnv = process.env): AiProvider {
  const value = env.WORKY_AI_PROVIDER?.trim().toLowerCase();
  return value === 'mock' || value === 'fallback' ? value : 'ollama';
}

export function getTimeoutMs(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.WORKY_AI_TIMEOUT_MS);
  return Number.isFinite(n) && n > 0 ? n : 25_000;
}

export interface AiStatus {
  provider: AiProvider;
  model: string;
  ollamaDisponible: boolean;
  modeloInstalado: boolean;
  modeloCargado: boolean;
}

/**
 * Ollama reports `qwen3.8:latest` while the env may say `qwen3.8` (or the
 * reverse). Treat the implicit `:latest` tag as the same model.
 */
export function modelNameMatches(installed: string, configured: string): boolean {
  const normalize = (name: string) => name.trim().replace(/:latest$/i, '');
  return normalize(installed) === normalize(configured);
}

/** Estado para GET /api/chat. Con warmup=true carga el modelo en la GPU (evita el arranque en frío). */
export async function getAiStatus(opts: { warmup?: boolean } = {}): Promise<AiStatus> {
  const provider = getProvider();
  const { baseUrl, model } = ollamaConfigFromEnv();
  const status: AiStatus = { provider, model, ollamaDisponible: false, modeloInstalado: false, modeloCargado: false };
  try {
    const signal = AbortSignal.timeout(3_000);
    const [tags, ps] = await Promise.all([
      fetch(`${baseUrl}/api/tags`, { signal }).then((r) => r.json() as Promise<{ models?: { name: string }[] }>),
      fetch(`${baseUrl}/api/ps`, { signal }).then((r) => r.json() as Promise<{ models?: { name: string }[] }>),
    ]);
    status.ollamaDisponible = true;
    status.modeloInstalado = Boolean(tags.models?.some((m) => modelNameMatches(m.name, model)));
    status.modeloCargado = Boolean(ps.models?.some((m) => modelNameMatches(m.name, model)));
    if (opts.warmup && status.modeloInstalado && !status.modeloCargado) {
      await createOllamaClient({ baseUrl, model }).chat(
        [{ role: 'user', content: 'Hola' }],
        [],
        AbortSignal.timeout(60_000)
      );
      status.modeloCargado = true;
    }
  } catch {
    // Ollama apagado o inaccesible: el chat responderá con el respaldo.
  }
  return status;
}

function describirError(error: unknown): string {
  if (error instanceof AgentError) {
    return `${error.message} Herramientas intentadas: ${error.toolCalls.join(' → ') || 'ninguna'}`.slice(0, 240);
  }
  if (error instanceof Error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') return 'timeout del modelo';
    return error.message.slice(0, 160);
  }
  return 'error desconocido';
}

function nombreError(error: unknown): string {
  return error instanceof Error && error.name ? error.name : 'desconocido';
}

export async function handleChat(
  request: ChatRequest,
  deps: { llm?: LlmClient; provider?: AiProvider; timeoutMs?: number } = {}
): Promise<ChatResponse> {
  // Defensa para llamadores directos (tests): la ruta ya sanea antes de entrar.
  const saneado = sanitizarHistorial(request.messages);
  const safeRequest: ChatRequest = { ...request, messages: saneado.messages };
  const conPrivacidad = (result: ChatResponse): ChatResponse => {
    if (saneado.piiDetectada) result.meta.privacidadProtegida = true;
    return result;
  };
  const provider = deps.provider ?? getProvider();

  // Preguntas de sueldo: respuesta fija en TODOS los modos (el CSV no tiene sueldos).
  if (safeRequest.mode === 'career_qa') {
    const fija = responderSiEsPreguntaDeSueldo(safeRequest);
    if (fija) return conPrivacidad(fija);
  }

  if (provider === 'mock') {
    return conPrivacidad(
      safeRequest.mode === 'discovery' ? mockDiscovery(safeRequest) : mockCareerQa(safeRequest)
    );
  }
  if (provider === 'fallback') {
    return conPrivacidad(
      safeRequest.mode === 'discovery'
        ? fallbackDiscovery(safeRequest, 'WORKY_AI_PROVIDER=fallback')
        : fallbackCareerQa(safeRequest, 'WORKY_AI_PROVIDER=fallback')
    );
  }

  const llm = deps.llm ?? createOllamaClient(ollamaConfigFromEnv());
  const signal = AbortSignal.timeout(deps.timeoutMs ?? getTimeoutMs());
  try {
    return conPrivacidad(
      safeRequest.mode === 'discovery'
        ? await agentDiscovery(safeRequest, llm, signal)
        : await agentCareerQa(safeRequest, llm, signal)
    );
  } catch (error) {
    const reason = describirError(error);
    console.warn(`[worky] agente falló (${nombreError(error)}); usando respaldo`);
    const respaldo =
      safeRequest.mode === 'discovery'
        ? fallbackDiscovery(safeRequest, reason)
        : fallbackCareerQa(safeRequest, reason);
    return conPrivacidad(respaldo);
  }
}
