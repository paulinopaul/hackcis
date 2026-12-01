/**
 * Bucle del agente (tool calling):
 *
 *   1. El modelo recibe el prompt, la conversación y las herramientas permitidas.
 *   2. Si pide una herramienta, la ejecutamos con código y validamos sus argumentos con zod.
 *      - Error → se lo devolvemos como mensaje "tool" para que se corrija.
 *      - Herramienta terminal válida → termina el turno con ese resultado.
 *   3. Si responde solo texto, le recordamos que use una herramienta.
 *   4. Si se acaban los pasos o el tiempo, lanzamos AgentError (→ respaldo).
 */
import type { LlmClient, LlmMessage } from './llm';
import type { ChatMessage } from './schemas';
import type { AgentContext, AgentTool } from './tools';

export class AgentError extends Error {
  constructor(
    message: string,
    readonly toolCalls: string[]
  ) {
    super(message);
    this.name = 'AgentError';
  }
}

export interface AgentRunResult {
  toolName: string;
  value: unknown;
  toolCalls: string[];
  steps: number;
}

export async function runAgent(opts: {
  llm: LlmClient;
  system: string;
  history: ChatMessage[];
  tools: AgentTool[];
  ctx: AgentContext;
  maxSteps: number;
  signal?: AbortSignal;
}): Promise<AgentRunResult> {
  const { llm, system, history, tools, ctx, maxSteps, signal } = opts;
  const byName = new Map(tools.map((t) => [t.name, t]));
  const definitions = tools.map((t) => t.definition);
  const toolCalls: string[] = [];
  const messages: LlmMessage[] = [
    { role: 'system', content: system },
    ...history.map((m) => ({ role: m.role, content: m.content })),
  ];

  for (let step = 1; step <= maxSteps; step++) {
    const reply = await llm.chat(messages, definitions, signal);
    messages.push(reply);

    if (!reply.tool_calls || reply.tool_calls.length === 0) {
      messages.push({
        role: 'user',
        content: `(Sistema) Responde llamando a una de estas herramientas: ${[...byName.keys()].join(', ')}.`,
      });
      continue;
    }

    for (const call of reply.tool_calls) {
      const name = call.function.name;
      toolCalls.push(name);
      const tool = byName.get(name);
      if (!tool) {
        messages.push({
          role: 'tool',
          tool_name: name,
          content: JSON.stringify({ error: `Herramienta no disponible ahora. Usa: ${[...byName.keys()].join(', ')}.` }),
        });
        continue;
      }
      const result = tool.run(call.function.arguments, ctx);
      if (result.ok && tool.terminal) {
        return { toolName: name, value: result.value, toolCalls, steps: step };
      }
      messages.push({
        role: 'tool',
        tool_name: name,
        content: JSON.stringify(result.ok ? result.value : { error: result.error }),
      });
    }
  }

  throw new AgentError(`El agente no terminó en ${maxSteps} pasos.`, toolCalls);
}
