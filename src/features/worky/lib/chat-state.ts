/**
 * Pure state helpers for the conversation clear flows.
 *
 * The workspace holds the conversation inside several `useState` calls; these
 * helpers keep the "start over" shape in one place so a clear never resets only
 * half of the conversation.
 */
import { sanitizarMensajeEstudiante } from '@/ai/privacy';
import type { ChatMessage, PresentarPreguntaPayload, ResponseMeta } from '@/ai/schemas';
import type { EmitirRecomendacionesPayload } from '@/domain/vocational/types';

/**
 * The user turn as it may enter visible state and the request. PII is redacted
 * on the device first, so a DNI or phone never sits in the transcript and is
 * never sent in clear text to the local service.
 */
export function mensajeDeUsuario(raw: string): { message: ChatMessage; piiDetectada: boolean } {
  const saneado = sanitizarMensajeEstudiante(raw.trim());
  return {
    message: { role: 'user', content: saneado.texto },
    piiDetectada: saneado.piiDetectada,
  };
}

/**
 * The shield is announced when either side saw PII: the browser redacts before
 * sending, so the server may never see it. The local detection must still
 * surface the seal.
 */
export function metaConPrivacidad(meta: ResponseMeta, piiLocal: boolean): ResponseMeta {
  if (!piiLocal || meta.privacidadProtegida) return meta;
  return { ...meta, privacidadProtegida: true };
}

export interface EstadoChat {
  messages: ChatMessage[];
  pregunta: PresentarPreguntaPayload | null;
  recomendaciones: EmitirRecomendacionesPayload | null;
  meta: ResponseMeta | null;
}

/** Empty conversation: no messages, no pending question, no recommendations, no meta. */
export function estadoInicialChat(): EstadoChat {
  return {
    messages: [],
    pregunta: null,
    recomendaciones: null,
    meta: null,
  };
}

/** A fresh copy of the initial conversation, safe to hand to several setState calls. */
export function limpiarChat(): EstadoChat {
  return estadoInicialChat();
}
