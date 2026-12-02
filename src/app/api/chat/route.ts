import {
  ChatRequestSchema,
  ChatResponseSchema,
  type ChatErrorResponse,
} from '@/ai/schemas';
import { getAiStatus, handleChat } from '@/ai/worky-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function errorResponse(status: number, body: ChatErrorResponse) {
  return Response.json(body, { status });
}

/** GET /api/chat → estado del modelo. GET /api/chat?warmup=1 → además lo carga en la GPU. */
export async function GET(req: Request) {
  const warmup = new URL(req.url).searchParams.get('warmup') === '1';
  return Response.json(await getAiStatus({ warmup }));
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return errorResponse(400, {
      type: 'error',
      error: { code: 'invalid_request', message: 'El cuerpo debe ser JSON válido.' },
    });
  }

  const parsed = ChatRequestSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(400, {
      type: 'error',
      error: {
        code: 'invalid_request',
        message: 'La petición no cumple el contrato de /api/chat.',
        issues: parsed.error.issues.map((i) => `${i.path.join('.') || '(raíz)'}: ${i.message}`),
      },
    });
  }

  const started = performance.now();
  try {
    const result = await handleChat(parsed.data);
    result.meta.latencyMs = Math.round(performance.now() - started);
    // Última barrera: nada sale al frontend sin cumplir el contrato.
    return Response.json(ChatResponseSchema.parse(result));
  } catch (error) {
    console.error('[api/chat] error interno', error);
    return errorResponse(500, {
      type: 'error',
      error: { code: 'internal_error', message: 'Worky no pudo responder. Intenta de nuevo.' },
    });
  }
}
