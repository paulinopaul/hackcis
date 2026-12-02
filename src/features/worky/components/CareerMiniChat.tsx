'use client';

import React, { useState, type FormEvent } from 'react';
import type { ChatMessage } from '@/ai/schemas';
import type { Carrera } from '@/domain/vocational/types';
import {
  ChatClientError,
  requestCareerAnswer,
  type CareerAnswerResponse,
} from '@/features/worky/lib/chat-client';
import styles from './CareerMiniChat.module.css';

/**
 * Mini-chat de la carrera activa. Responde con el modo `career_qa` de
 * /api/chat y muestra la ficha oficial que devuelve el backend (nunca datos
 * escritos por el modelo).
 */
export function CareerMiniChat({ career }: { career: Carrera }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState<CareerAnswerResponse | null>(null);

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
      setAnswer(result);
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
    const question = raw.trim();
    if (!question || loading) return;
    setDraft('');
    void send([...messages, { role: 'user', content: question }]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  const sourceLabel = answer?.meta.source === 'model'
    ? 'Modelo local'
    : answer?.meta.source === 'fallback'
      ? 'Modo respaldo'
      : answer?.meta.source === 'mock'
        ? 'Modo demo'
        : '';

  return (
    <div className={styles.chat} aria-label="Mini chat sobre esta carrera">
      <p className={styles.kicker}>Pregúntale a Worky sobre esta carrera</p>
      <div className={styles.quickReplies}>
        {career.preguntasSugeridasMiniChat.map((question) => (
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
          <dl className={styles.ficha}>
            <div>
              <dt>Duración</dt>
              <dd>{answer.ficha.duracionAnios} años</dd>
            </div>
            <div>
              <dt>Pensión mensual</dt>
              <dd>{answer.ficha.pensionTexto}</dd>
            </div>
            <div>
              <dt>Salidas laborales</dt>
              <dd>{answer.ficha.salidasLaborales.join(' · ')}</dd>
            </div>
          </dl>
          <p className={styles.meta}>
            {sourceLabel}
            {answer.meta.model ? ` · ${answer.meta.model}` : ''} · {answer.meta.latencyMs} ms
          </p>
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
      <p className={styles.note}>
        Respuesta generada con Ollama local; si no está disponible, se usa el respaldo.
      </p>
    </div>
  );
}
