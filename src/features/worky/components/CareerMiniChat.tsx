'use client';

import React, { useRef, useState, type FormEvent } from 'react';
import type { ChatMessage } from '@/ai/schemas';
import type { Carrera } from '@/domain/vocational/types';
import { mensajeDeUsuario, metaConPrivacidad } from '@/features/worky/lib/chat-state';
import {
  ChatClientError,
  requestCareerAnswer,
  type CareerAnswerResponse,
} from '@/features/worky/lib/chat-client';
import { OfficialFichaCards } from './OfficialFichaCards';
import { PrivacySeal } from './PrivacySeal';
import styles from './CareerMiniChat.module.css';

/**
 * Mini-chat de la carrera activa. Responde con el modo `career_qa` de
 * /api/chat y muestra la ficha oficial que devuelve el backend (nunca datos
 * escritos por el modelo).
 */
export function CareerMiniChat({ career, compact = false }: { career: Carrera; compact?: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState<CareerAnswerResponse | null>(null);
  const piiLocal = useRef(false);
  const quickReplies = compact
    ? [...career.preguntasSugeridasMiniChat, '¿Qué gastos extra tiene?', '¿Cómo es un día ahí?']
    : career.preguntasSugeridasMiniChat;

  async function send(next: ChatMessage[]) {
    if (loading) return;
    setMessages(next);
    setLoading(true);
    setError('');
    try {
      const result = await requestCareerAnswer({
        mode: 'career_qa',
        activeCarreraId: career.id,
        messages: next,
      });
      setAnswer({ ...result, meta: metaConPrivacidad(result.meta, piiLocal.current) });
      setMessages([...next, { role: 'assistant', content: result.respuesta.texto }]);
    } catch (cause) {
      setError(
        cause instanceof ChatClientError
          ? cause.message
          : 'No pudimos conectar con el asistente. Intenta de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  }

  function ask(raw: string) {
    if (!raw.trim() || loading) return;
    const { message, piiDetectada } = mensajeDeUsuario(raw);
    if (piiDetectada) piiLocal.current = true;
    setDraft('');
    void send([...messages, message]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  function clearConversation() {
    setMessages([]);
    setDraft('');
    setError('');
    setAnswer(null);
  }

  return (
    <div className={compact ? `${styles.chat} ${styles.isCompact}` : styles.chat} aria-label="Mini chat sobre esta carrera">
      <p className={styles.kicker}>Pregúntale a Worky sobre esta carrera</p>
      <div className={styles.quickReplies}>
        {quickReplies.map((question) => (
          <button key={question} type="button" onClick={() => ask(question)} disabled={loading}>
            {question}
          </button>
        ))}
      </div>
      {messages.filter((message) => message.role === 'user').length > 0 && (
        <div className={styles.history}>
          {messages
            .filter((message) => message.role === 'user')
            .slice(-3)
            .map((message, index) => (
              <span key={`${message.content}-${index}`}>{message.content}</span>
            ))}
        </div>
      )}
      {answer && (
        <div className={styles.answer}>
          <p className={styles.text}>{answer.respuesta.texto}</p>
          {answer.respuesta.invitacionFamilia && (
            <p className={styles.family}>{answer.respuesta.invitacionFamilia}</p>
          )}
          {compact ? (
            <details className={styles.official}>
              <summary>Datos oficiales a la mano</summary>
              <OfficialFichaCards ficha={answer.ficha} variant="compact" showHeading={false} />
            </details>
          ) : (
            <OfficialFichaCards ficha={answer.ficha} variant="compact" />
          )}
        </div>
      )}
      {error && (
        <div className={styles.error} role="alert">
          {error}
          <button type="button" onClick={() => void send(messages)} disabled={loading}>
            Reintentar
          </button>
        </div>
      )}
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={loading ? 'Worky está respondiendo…' : 'Escribe tu pregunta…'}
          aria-label="Tu pregunta sobre esta carrera"
          maxLength={1000}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !draft.trim()}>
          {loading ? 'Enviando…' : 'Preguntar'}
        </button>
      </form>
      <PrivacySeal
        protegida={answer?.meta.privacidadProtegida === true}
        hasMessages={messages.length > 0 || Boolean(answer)}
        onClear={clearConversation}
      />
    </div>
  );
}
