/**
 * Punto de entrada del backend de IA. Decide qué motor responde según
 * WORKY_AI_PROVIDER (por defecto: mock).
 */
import { mockCareerQa, mockDiscovery } from './mock-service';
import type { ChatRequest, ChatResponse } from './schemas';

export type AiProvider = 'mock';

export function getProvider(): AiProvider {
  return 'mock';
}

export async function handleChat(request: ChatRequest): Promise<ChatResponse> {
  return request.mode === 'discovery' ? mockDiscovery(request) : mockCareerQa(request);
}
