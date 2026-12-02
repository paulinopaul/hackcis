import React from 'react';

/**
 * Privacy seal for a conversation.
 *
 * Pure presentational: `protegida` says whether PII was redacted in the last
 * turn, and the clear button only exists when a handler is supplied (the older
 * mini-chat renders the seal without one).
 */
export function PrivacySeal({
  protegida,
  onClear,
  clearLabel = 'Limpiar conversación',
}: {
  protegida: boolean;
  onClear?: () => void;
  clearLabel?: string;
}) {
  return (
    <div
      className={`worky-privacy-seal ${protegida ? 'is-protected' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="worky-privacy-seal-text">
        {protegida
          ? 'Se redactaron datos personales antes de enviarlos'
          : 'Conversación protegida'}
      </span>
      {onClear && (
        <button type="button" className="worky-privacy-clear" onClick={onClear}>
          {clearLabel}
        </button>
      )}
    </div>
  );
}
