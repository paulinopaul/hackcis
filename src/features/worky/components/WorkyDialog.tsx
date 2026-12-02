'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function WorkyDialog({
  title,
  onClose,
  children,
  role = 'dialog',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  role?: 'dialog' | 'alertdialog';
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="worky-dialog"
      role={role}
      aria-modal="true"
      aria-labelledby="worky-dialog-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onCloseRef.current();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onCloseRef.current();
      }}
    >
      <div className="worky-dialog-heading">
        <h2 id="worky-dialog-title">{title}</h2>
        <button className="worky-icon-button" aria-label="Cerrar diálogo" onClick={onClose}>×</button>
      </div>
      {children}
    </dialog>
  );
}
