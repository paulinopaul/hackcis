'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import type { MascotTheme } from '@/features/worky/lib/career-worlds';
import styles from './WorkyNarrator.module.css';

const MASCOT = '/assets/worky-v6/2dfc0e02a7c4309f';

export interface NarratorClip {
  /** Changes when the learner scrolls into a section with its own narration. */
  id: string;
  src: string;
  title: string;
  text: string;
}

/** Side of the viewport the mascot sits on, so it never covers the content. */
export type MascotDock = 'left' | 'right';

/**
 * The panel Worky opens. Extracted so both the closed and the open reading can
 * be asserted without a DOM; the parent owns the state and the audio element.
 */
export function NarratorPanel({
  clip,
  panelId,
  playing,
  unavailable,
  transcriptOpen,
  onToggleSound,
  onToggleTranscript,
  onClose,
}: {
  clip: NarratorClip;
  panelId: string;
  playing: boolean;
  unavailable: boolean;
  transcriptOpen: boolean;
  onToggleSound: () => void;
  onToggleTranscript: () => void;
  onClose: () => void;
}) {
  return (
    <div className={styles.panel} id={panelId}>
      <div className={styles.head}>
        <p className={styles.kicker}>Worky te lo cuenta</p>
        <button type="button" className={styles.close} onClick={onClose}>
          <span aria-hidden="true">✕</span>
          <span className={styles.srOnly}>Cerrar lo que Worky te cuenta</span>
        </button>
      </div>
      <p className={styles.title}>{clip.title}</p>
      {unavailable ? (
        <p role="status" className={styles.status}>El audio no está disponible. Puedes leerlo aquí.</p>
      ) : (
        <button type="button" className={styles.listen} onClick={onToggleSound} aria-pressed={playing}>
          {playing ? 'Pausar' : 'Escuchar'}
        </button>
      )}
      <button
        type="button"
        className={styles.read}
        onClick={onToggleTranscript}
        aria-expanded={transcriptOpen}
      >
        {transcriptOpen ? 'Ocultar lo que dice' : 'Leer lo que dice'}
      </button>
      {transcriptOpen && <p className={styles.transcript}>{clip.text}</p>}
    </div>
  );
}

/**
 * Worky walks beside the learner through the career page and is the voice on
 * screen. At rest only the mascot shows: the panel with sound and transcript
 * opens on click and closes on a second click or with its own ✕. Sound stays
 * manual and the same words stay readable without it.
 */
export function WorkyNarrator({
  clip,
  motionOff,
  mascot,
  dock = 'right',
}: {
  clip: NarratorClip;
  motionOff: boolean;
  mascot?: MascotTheme;
  dock?: MascotDock;
}) {
  const player = useRef<HTMLAudioElement>(null);
  const panelId = useId();
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [themedFailed, setThemedFailed] = useState(false);

  useEffect(() => {
    setThemedFailed(false);
  }, [mascot?.src]);

  useEffect(() => {
    const audio = player.current;
    audio?.pause();
    setPlaying(false);
    setUnavailable(false);
    return () => audio?.pause();
  }, [clip.id]);

  async function toggleSound() {
    const audio = player.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
    } catch {
      setUnavailable(true);
    }
  }

  function closePanel() {
    player.current?.pause();
    setPanelOpen(false);
    setTranscriptOpen(false);
  }

  const useThemed = Boolean(mascot?.src) && !themedFailed;
  const mascotSrc = useThemed
    ? (mascot?.src as string)
    : `${MASCOT}.${motionOff ? 'still.webp' : 'gif'}`;

  return (
    <aside
      className={styles.narrator}
      aria-label="Worky te acompaña"
      data-motion={motionOff ? 'off' : 'on'}
      data-dock={dock}
      data-open={panelOpen ? 'true' : 'false'}
    >
      <button
        type="button"
        className={styles.trigger}
        onClick={() => (panelOpen ? closePanel() : setPanelOpen(true))}
        aria-expanded={panelOpen}
        aria-controls={panelId}
      >
        <img
          className={styles.mascot}
          src={mascotSrc}
          alt="Worky, tu acompañante de orientación"
          width={96}
          height={96}
          style={useThemed ? { filter: 'none' } : mascot ? { filter: mascot.filter } : undefined}
          onError={() => {
            if (useThemed) setThemedFailed(true);
          }}
        />
        <span className={styles.hint} aria-hidden="true">…</span>
        <span className={styles.srOnly}>
          {panelOpen ? 'Cerrar lo que Worky te cuenta' : 'Worky te lo cuenta: abrir'}
        </span>
      </button>

      {panelOpen && (
        <NarratorPanel
          clip={clip}
          panelId={panelId}
          playing={playing}
          unavailable={unavailable}
          transcriptOpen={transcriptOpen}
          onToggleSound={toggleSound}
          onToggleTranscript={() => setTranscriptOpen((shown) => !shown)}
          onClose={closePanel}
        />
      )}

      <audio
        ref={player}
        src={clip.src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setUnavailable(true)}
      />
    </aside>
  );
}
