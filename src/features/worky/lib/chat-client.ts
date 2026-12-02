/**
 * Cliente tipado del frontend hacia /api/chat.
 *
 * - Valida cada respuesta con el mismo contrato zod del backend.
 * - Acepta un `fetcher` opcional para probarlo sin red.
 * - Convierte los errores HTTP en `ChatClientError` con mensaje legible.
 */
import { z } from 'zod';
import {
  ChatErrorResponseSchema,
  PreguntaResponseSchema,
  RecomendacionesResponseSchema,
  RespuestaCarreraResponseSchema,
  type CareerQaRequest,
  type DiscoveryRequest,
} from '@/ai/schemas';

export const AiStatusSchema = z.object({
  provider: z.enum(['ollama', 'fallback', 'mock']),
  model: z.string(),
  ollamaDisponible: z.boolean(),
  modeloInstalado: z.boolean(),
  modeloCargado: z.boolean(),
});

export type AiStatus = z.infer<typeof AiStatusSchema>;

export type DiscoveryTurnResponse =
  | z.infer<typeof PreguntaResponseSchema>
  | z.infer<typeof RecomendacionesResponseSchema>;

export type CareerAnswerResponse = z.infer<typeof RespuestaCarreraResponseSchema>;

export type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class ChatClientError extends Error {
  readonly status: number;
  readonly issues?: string[];

  constructor(message: string, status = 0, issues?: string[]) {
    super(message);
    this.name = 'ChatClientError';
    this.status = status;
    this.issues = issues;
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function errorFromResponse(body: unknown, status: number): ChatClientError {
  const parsed = ChatErrorResponseSchema.safeParse(body);
  if (parsed.success) {
    return new ChatClientError(parsed.data.error.message, status, parsed.data.error.issues);
  }
  return new ChatClientError('El servicio de orientación respondió con un error inesperado.', status);
}

async function postChat(body: unknown, fetcher: Fetcher): Promise<unknown> {
  const response = await fetcher('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await readJson(response);
  if (!response.ok) throw errorFromResponse(json, response.status);
  return json;
}

/** GET /api/chat → estado del modelo. Con warmup=true además lo carga. */
export async function fetchAiStatus(
  opts: { warmup?: boolean } = {},
  fetcher: Fetcher = fetch
): Promise<AiStatus> {
  const response = await fetcher(opts.warmup ? '/api/chat?warmup=1' : '/api/chat', { method: 'GET' });
  const json = await readJson(response);
  if (!response.ok) throw errorFromResponse(json, response.status);
  const parsed = AiStatusSchema.safeParse(json);
  if (!parsed.success) {
    throw new ChatClientError('El estado del asistente no cumple el contrato esperado.');
  }
  return parsed.data;
}

/** POST /api/chat (mode: discovery) → pregunta o recomendaciones. */
export async function requestDiscoveryTurn(
  request: DiscoveryRequest,
  fetcher: Fetcher = fetch
): Promise<DiscoveryTurnResponse> {
  const json = await postChat(request, fetcher);
  const parsed = z
    .union([PreguntaResponseSchema, RecomendacionesResponseSchema])
    .safeParse(json);
  if (!parsed.success) {
    throw new ChatClientError(
      'La respuesta de descubrimiento no cumple el contrato de /api/chat.',
      0,
      parsed.error.issues.map((issue) => `${issue.path.join('.') || '(raíz)'}: ${issue.message}`)
    );
  }
  return parsed.data;
}

/** POST /api/chat (mode: career_qa) → respuesta del mini-chat de una carrera. */
export async function requestCareerAnswer(
  request: CareerQaRequest,
  fetcher: Fetcher = fetch
): Promise<CareerAnswerResponse> {
  const json = await postChat(request, fetcher);
  const parsed = RespuestaCarreraResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new ChatClientError(
      'La respuesta del mini-chat no cumple el contrato de /api/chat.',
      0,
      parsed.error.issues.map((issue) => `${issue.path.join('.') || '(raíz)'}: ${issue.message}`)
    );
  }
  return parsed.data;
}
