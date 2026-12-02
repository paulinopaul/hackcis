import React from 'react';

/**
 * Privacy seal for a conversation.
 *
 * Pure presentational: `protegida` says whether PII was redacted in the last
 * turn, `hasMessages` says whether the conversation already holds user
 * content. At rest it shows a single discreet line and no controls; the clear
 * button only exists when a handler is supplied.
 */
export function PrivacySeal({
  protegida,
  hasMessages = false,
  onClear,
  clearLabel = 'Limpiar conversación',
}: {
  protegida: boolean;
  hasMessages?: boolean;
  onClear?: () => void;
  clearLabel?: string;
}) {
  const atRest = !protegida && !hasMessages;
  return (
    <div
      className={`worky-privacy-seal ${protegida ? 'is-protected' : ''} ${atRest ? 'is-rest' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="worky-privacy-seal-text">
        {atRest
          ? 'Tus datos personales no se guardan'
          : protegida
            ? 'Se redactaron datos personales antes de enviarlos'
            : 'Conversación protegida'}
      </span>
      {!atRest && onClear && (
        <button type="button" className="worky-privacy-clear" onClick={onClear}>
          {clearLabel}
        </button>
      )}
    </div>
  );
}
