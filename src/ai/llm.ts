/**
 * Cliente mínimo para la API /api/chat de Ollama (modelo local).
 * Sin librerías extra: fetch nativo + validación zod de la respuesta.
 * Docs: https://docs.ollama.com/capabilities/tool-calling
 */
import { z } from 'zod';

export interface LlmToolCall {
  function: { name: string; arguments: Record<string, unknown> };
}

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: LlmToolCall[];
  tool_name?: string;
}

export interface LlmToolDefinition {
  type: 'function';
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

export interface LlmClient {
  model: string;
  chat(messages: LlmMessage[], tools: LlmToolDefinition[], signal?: AbortSignal): Promise<LlmMessage>;
}

const OllamaResponseSchema = z.object({
  message: z.object({
    role: z.literal('assistant'),
    content: z.string().default(''),
    tool_calls: z
      .array(
        z.object({
          function: z.object({
            name: z.string(),
            // Ollama manda un objeto; algunos modelos mandan un string JSON.
            arguments: z.union([z.record(z.unknown()), z.string()]),
          }),
        })
      )
      .optional(),
  }),
});

function parseArguments(raw: Record<string, unknown> | string): Record<string, unknown> {
  if (typeof raw !== 'string') return raw;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export interface OllamaConfig {
  baseUrl: string;
  model: string;
}

export function ollamaConfigFromEnv(env: NodeJS.ProcessEnv = process.env): OllamaConfig {
  return {
    baseUrl: (env.OLLAMA_BASE_URL ?? 'http://127.0.0.1:11434').replace(/\/$/, ''),
    model: env.OLLAMA_MODEL ?? 'qwen2.5:3b',
  };
}

export function createOllamaClient(config: OllamaConfig): LlmClient {
  return {
    model: config.model,
    async chat(messages, tools, signal) {
      const res = await fetch(`${config.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal,
        body: JSON.stringify({
          model: config.model,
          messages,
          tools,
          stream: false,
          think: false,
          keep_alive: '2h',
          options: { temperature: 0.2, num_ctx: 8192 },
        }),
      });
      if (!res.ok) {
        throw new Error(`Ollama respondió ${res.status}: ${(await res.text()).slice(0, 200)}`);
      }
      const { message } = OllamaResponseSchema.parse(await res.json());
      return {
        role: 'assistant',
        content: message.content,
        tool_calls: message.tool_calls?.map((tc) => ({
          function: { name: tc.function.name, arguments: parseArguments(tc.function.arguments) },
        })),
      };
    },
  };
}
