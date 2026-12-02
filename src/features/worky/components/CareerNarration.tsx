'use client';

import { useState, type ReactNode } from 'react';

export function CareerNarration({ transcript, audioSrc, children }: {
  transcript: string;
  audioSrc?: string;
  children: ReactNode;
}) {
  const [status, setStatus] = useState('');
  const [playing, setPlaying] = useState(false);

  return (
    <section aria-label="Narración de la carrera">
      {audioSrc ? (
        <>
          <audio
            aria-label="Narración SOL" controls preload="none" src={audioSrc}
            onWaiting={() => setStatus('Cargando narración…')}
            onPlaying={() => { setStatus(''); setPlaying(true); }}
            onPause={() => { setStatus(''); setPlaying(false); }}
            onEnded={() => setPlaying(false)}
            onError={() => { setPlaying(false); setStatus('No se pudo cargar el audio. Puedes leer la narración.'); }}
          />
          <span className="worky-narration-wave" data-playing={playing} aria-hidden="true">▂ ▅ ▃ ▆ ▂</span>
          <p role="status">{status}</p>
        </>
      ) : children}
      <details><summary>Leer la narración</summary><p>{transcript}</p></details>
    </section>
  );
}
