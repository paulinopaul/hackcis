'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './WorkyNarrator.module.css';

const MASCOT = '/assets/worky-v6/2dfc0e02a7c4309f';

export interface NarratorClip {
  /** Changes when the learner scrolls into a section with its own narration. */
  id: string;
  src: string;
  title: string;
  text: string;
}

/**
 * Worky floats beside the learner through the career page and is the voice on
 * screen. Sound is always manual and the same words stay readable without it.
 */
export function WorkyNarrator({ clip, motionOff }: { clip: NarratorClip; motionOff: boolean }) {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const audio = player.current;
    audio?.pause();
    setPlaying(false);
    setUnavailable(false);
    return () => audio?.pause();
  }, [clip.id]);

  async function toggle() {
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

  return (
    <aside className={styles.narrator} aria-label="Worky te acompaña" data-motion={motionOff ? 'off' : 'on'}>
      <img
        className={styles.mascot}
        src={`${MASCOT}.${motionOff ? 'still.webp' : 'gif'}`}
        alt="Worky, tu acompañante de orientación"
        width={96}
        height={96}
      />
      <div className={styles.panel}>
        <p className={styles.kicker}>Worky te lo cuenta</p>
        <p className={styles.title}>{clip.title}</p>
        {unavailable ? (
          <p role="status" className={styles.status}>El audio no está disponible. Puedes leerlo aquí.</p>
        ) : (
          <button type="button" className={styles.listen} onClick={toggle} aria-pressed={playing}>
            {playing ? 'Pausar' : 'Escuchar'}
          </button>
        )}
        <button
          type="button"
          className={styles.read}
          onClick={() => setOpen((shown) => !shown)}
          aria-expanded={open}
        >
          {open ? 'Ocultar lo que dice' : 'Leer lo que dice'}
        </button>
        {open && <p className={styles.transcript}>{clip.text}</p>}
        <audio
          ref={player}
          src={clip.src}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => setUnavailable(true)}
        />
      </div>
    </aside>
  );
}
