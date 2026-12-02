import React, { type FormEvent } from 'react';
import type { ChatMessage, ResponseMeta } from '@/ai/schemas';
import type { Carrera, CarreraId } from '@/domain/vocational/types';
import type { CareerAnswerResponse } from '@/features/worky/lib/chat-client';
import { OfficialFichaCards } from './OfficialFichaCards';
import { PrivacySeal } from './PrivacySeal';

/**
 * Consultor panel: search one of the 40 careers and chat about it.
 *
 * Pure presentational. The workspace owns the state and the request; this
 * component never calls /api/chat itself. The official ficha and the privacy
 * seal are rendered from the answer the parent passes in.
 */
export interface CareerConsultantProps {
  careers: readonly Carrera[];
  search: string;
  onSearchChange: (value: string) => void;
  selectedId: CarreraId;
  onSelectCareer: (id: CarreraId) => void;
  chips: readonly string[];
  messages: readonly ChatMessage[];
  answer: CareerAnswerResponse | null;
  meta: ResponseMeta | null;
  loading: boolean;
  error: string;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (question: string) => void;
  onClear?: () => void;
  onRetry?: () => void;
  /** Show the technical source badge (?debug=1). Off for the student view. */
  debug?: boolean;
}

/** Curated chips for a career: its two mini-chat questions plus three practical ones. */
export function chipsDeCarrera(career: Carrera): string[] {
  return [
    ...career.preguntasSugeridasMiniChat,
    '¿Qué gastos extra tiene?',
    '¿Qué cursos del colegio ayudan?',
    '¿Cómo es un día ahí?',
  ];
}

const SOURCE_LABELS: Record<ResponseMeta['source'], string> = {
  model: 'Modelo local',
  fallback: 'Modo respaldo',
  mock: 'Modo demo',
};

export function CareerConsultant({
  careers,
  search,
  onSearchChange,
  selectedId,
  onSelectCareer,
  chips,
  messages,
  answer,
  meta,
  loading,
  error,
  draft,
  onDraftChange,
  onSend,
  onClear,
  onRetry,
  debug = false,
}: CareerConsultantProps) {
  const term = search.trim().toLocaleLowerCase('es');
  const visibleCareers = careers.filter(
    (career) =>
      career.id === selectedId ||
      !term ||
      `${career.nombre} ${career.area}`.toLocaleLowerCase('es').includes(term)
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSend(draft);
  }

  return (
    <div className="worky-consultor" aria-label="Consultor de carreras">
      <div className="worky-consultor-selector">
        <label className="worky-consultor-search">
          Buscar carrera
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Escribe el nombre o el área…"
            aria-label="Buscar carrera"
            maxLength={60}
          />
        </label>
        <label className="worky-consultor-picker">
          Elige una carrera
          <select
            value={selectedId}
            onChange={(event) => onSelectCareer(event.target.value as CarreraId)}
            aria-label="Elige una carrera"
          >
            {visibleCareers.map((career) => (
              <option key={career.id} value={career.id}>
                {career.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="worky-quick-replies">
        {chips.map((chip) => (
          <button key={chip} type="button" onClick={() => onSend(chip)} disabled={loading}>
            {chip}
          </button>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="worky-chat-history">
          {messages.map((message, index) => (
            <div
              className={`worky-chat-turn ${message.role === 'assistant' ? 'is-assistant' : ''}`}
              key={`${message.role}-${index}`}
            >
              {message.role === 'assistant' ? <p>{message.content}</p> : <span>{message.content}</span>}
            </div>
          ))}
        </div>
      )}

      {answer && (
        <div className="worky-consultor-answer">
          {answer.respuesta.invitacionFamilia && (
            <p className="worky-consultor-family">{answer.respuesta.invitacionFamilia}</p>
          )}
          <OfficialFichaCards ficha={answer.ficha} variant="compact" />
        </div>
      )}

      {debug && meta && (
        <div className="worky-source-badge" data-source={meta.source}>
          <strong>{SOURCE_LABELS[meta.source]}</strong>
          <span>{meta.model ?? 'modelo local'} · {meta.latencyMs} ms</span>
          {meta.privacidadProtegida && <span>Datos personales redactados antes de enviarlos.</span>}
        </div>
      )}

      {error && (
        <div className="worky-error-notice" role="alert">
          {error}
          {onRetry && (
            <button type="button" className="worky-text-button" onClick={onRetry} disabled={loading}>
              Reintentar
            </button>
          )}
        </div>
      )}

      <form className="worky-chat-input" onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={loading ? 'Worky está respondiendo…' : 'Escribe tu pregunta sobre esta carrera…'}
          aria-label="Tu pregunta sobre esta carrera"
          maxLength={1000}
          disabled={loading}
        />
        <button type="submit" aria-label="Enviar pregunta" disabled={loading || !draft.trim()}>
          Preguntar
        </button>
      </form>

      <PrivacySeal
        protegida={meta?.privacidadProtegida === true}
        hasMessages={messages.some((message) => message.role === 'user')}
        onClear={onClear}
      />

      <p className="worky-note">
        Respuestas basadas en el catálogo oficial de carreras.
      </p>
    </div>
  );
}
