'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import type { Carrera } from '@/domain/vocational/types';
import type { MascotTheme } from '@/features/worky/lib/career-worlds';
import { CareerMiniChat } from './CareerMiniChat';
import styles from './WorkyNarrator.module.css';

const MASCOT = '/assets/worky-v6/2dfc0e02a7c4309f';

/** Mutable, render-surviving flags for the scroll voice and the popover. */
interface VoiceGuards {
  careerId?: string;
  autoTried: boolean;
  blocked: boolean;
  closed: boolean;
  endOpened: boolean;
  lastOpen: number;
  lastBusy: boolean;
}

export interface NarratorClip {
  /** Changes when the learner scrolls into a section with its own narration. */
  id: string;
  src: string;
  title: string;
  text: string;
}

/** Side of the viewport the mascot sits on, so it never covers the content. */
export type MascotDock = 'left' | 'right';

function clearBrowserVoice(ref: { current: SpeechSynthesisUtterance | null }, synth?: SpeechSynthesis) {
  const active = ref.current;
  if (!active) return false;
  ref.current = null;
  active.onend = active.onerror = null;
  synth?.cancel();
  return true;
}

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
  browserSpeaking = false,
  onToggleBrowserVoice,
  onToggleTranscript,
  onClose,
  autoplayBlocked = false,
}: {
  clip: NarratorClip;
  panelId: string;
  playing: boolean;
  unavailable: boolean;
  transcriptOpen: boolean;
  onToggleSound: () => void;
  browserSpeaking?: boolean;
  onToggleBrowserVoice?: () => void;
  onToggleTranscript: () => void;
  onClose: () => void;
  autoplayBlocked?: boolean;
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
        <>
          <p role="status" className={styles.status}>El audio no está disponible. Puedes leerlo aquí.</p>
          {onToggleBrowserVoice && (
            <button type="button" className={styles.listen} onClick={onToggleBrowserVoice} aria-pressed={browserSpeaking}>
              {browserSpeaking ? 'Detener voz del navegador' : 'Escuchar con voz del navegador'}
            </button>
          )}
        </>
      ) : autoplayBlocked && !playing ? (
        <button type="button" className={styles.listen} onClick={onToggleSound}>
          ▶ Escuchar a Worky
        </button>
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
 * manual unless the learner starts scrolling, and the same words stay readable
 * without it.
 */
export function WorkyNarrator({
  clip,
  motionOff,
  mascot,
  dock = 'right',
  career,
  scrollStarted,
  endReached,
  openRequestKey,
  onVoiceBusyChange,
}: {
  clip: NarratorClip;
  motionOff: boolean;
  mascot?: MascotTheme;
  dock?: MascotDock;
  career?: Carrera;
  scrollStarted?: boolean;
  endReached?: boolean;
  openRequestKey?: number;
  onVoiceBusyChange?: (busy: boolean) => void;
}) {
  const player = useRef<HTMLAudioElement>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const voice = useRef<VoiceGuards | null>(null);
  const panelId = useId();
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [themedFailed, setThemedFailed] = useState(false);
  const [browserSpeaking, setBrowserSpeaking] = useState(false);
  const [tab, setTab] = useState<'voice' | 'chat'>('voice');
  const [voicePill, setVoicePill] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [chatIntro, setChatIntro] = useState<'click' | 'end'>('click');
  const browserSpeech = typeof window !== 'undefined' && typeof SpeechSynthesisUtterance === 'function'
    ? window.speechSynthesis : undefined;

  /** Guards live in one ref and reset when a different career mounts. */
  function guards(): VoiceGuards {
    let current = voice.current;
    if (!current) {
      current = {
        careerId: career?.id,
        autoTried: false,
        blocked: false,
        closed: false,
        endOpened: false,
        lastOpen: 0,
        lastBusy: false,
      };
      voice.current = current;
    } else if (current.careerId !== career?.id) {
      current.careerId = career?.id;
      current.autoTried = false;
      current.blocked = false;
      current.closed = false;
      current.endOpened = false;
      current.lastOpen = 0;
      current.lastBusy = false;
    }
    return current;
  }

  useEffect(() => {
    setThemedFailed(false);
  }, [mascot?.src]);

  useEffect(() => {
    const audio = player.current;
    audio?.pause();
    setPlaying(false);
    setUnavailable(false);
    setBrowserSpeaking(false);
    return () => {
      audio?.pause();
      clearBrowserVoice(utterance, browserSpeech);
    };
  }, [clip.id, browserSpeech]);

  useEffect(() => {
    const current = guards();
    const busy = playing || browserSpeaking;
    if (busy === current.lastBusy) return;
    current.lastBusy = busy;
    onVoiceBusyChange?.(busy);
  }, [playing, browserSpeaking, onVoiceBusyChange]);

  useEffect(() => {
    if (!scrollStarted) return;
    const current = guards();
    if (current.autoTried || current.blocked) return;
    current.autoTried = true;
    const audio = player.current;
    if (!audio || !clip.src) {
      setVoicePill(true);
      if (!speakClip()) setUnavailable(true);
      setTab('voice');
      setPanelOpen(true);
      return;
    }
    setVoicePill(true);
    setAutoplayBlocked(false);
    const invite = () => {
      setVoicePill(false);
      setAutoplayBlocked(true);
      setTab('voice');
      setPanelOpen(true);
    };
    const fallback = () => {
      if (speakClip()) {
        setTab('voice');
        setPanelOpen(true);
        return;
      }
      invite();
    };
    try {
      Promise.resolve(audio.play()).catch((cause: unknown) => {
        // A blocked autoplay is an invitation; a broken clip falls back to the browser voice.
        if ((cause as { name?: string } | null)?.name === 'NotAllowedError') invite();
        else fallback();
      });
    } catch {
      fallback();
    }
  }, [scrollStarted, clip.id, career?.id]);

  useEffect(() => {
    if (!career || !openRequestKey || openRequestKey <= 0) return;
    const current = guards();
    if (openRequestKey === current.lastOpen) return;
    current.lastOpen = openRequestKey;
    current.closed = false;
    setChatIntro('click');
    setTab('chat');
    setPanelOpen(true);
  }, [openRequestKey, career?.id]);

  useEffect(() => {
    if (!career || !endReached) return;
    const current = guards();
    if (current.endOpened || current.closed) return;
    current.endOpened = true;
    setChatIntro('end');
    setTab('chat');
    setPanelOpen(true);
  }, [endReached, career?.id]);

  async function toggleSound() {
    const audio = player.current;
    if (!audio) return;
    if (playing) {
      guards().blocked = true;
      audio.pause();
      return;
    }
    try {
      await audio.play();
      setAutoplayBlocked(false);
      setVoicePill(true);
    } catch {
      setUnavailable(true);
    }
  }

  function stopBrowserVoice() {
    if (clearBrowserVoice(utterance, browserSpeech)) setBrowserSpeaking(false);
  }

  function speakClip(): boolean {
    if (!browserSpeech) return false;
    if (utterance.current) return true;
    const speech = new SpeechSynthesisUtterance(`${clip.title}. ${clip.text}`);
    speech.lang = 'es-PE';
    speech.onend = speech.onerror = () => {
      if (utterance.current !== speech) return;
      utterance.current = null;
      setBrowserSpeaking(false);
    };
    utterance.current = speech;
    setBrowserSpeaking(true);
    try {
      browserSpeech.speak(speech);
      return true;
    } catch {
      stopBrowserVoice();
      return false;
    }
  }

  function toggleBrowserVoice() {
    if (!browserSpeech) return;
    if (utterance.current) {
      stopBrowserVoice();
      return;
    }
    speakClip();
  }

  function closePanel() {
    guards().closed = true;
    player.current?.pause();
    stopBrowserVoice();
    setPanelOpen(false);
    setTranscriptOpen(false);
  }

  function openFromTrigger() {
    if (panelOpen) {
      closePanel();
      return;
    }
    if (career) {
      setChatIntro('click');
      setTab('chat');
    } else {
      setTab('voice');
    }
    setPanelOpen(true);
  }

  function pauseVoice() {
    guards().blocked = true;
    player.current?.pause();
    setVoicePill(false);
  }

  function muteVoice() {
    guards().blocked = true;
    player.current?.pause();
    stopBrowserVoice();
    setVoicePill(false);
  }

  const useThemed = Boolean(mascot?.src) && !themedFailed;
  const mascotSrc = useThemed
    ? (mascot?.src as string)
    : `${MASCOT}.${motionOff ? 'still.webp' : 'gif'}`;
  const greeting = chatIntro === 'end' && career
    ? `Terminaste de leer sobre ${career.nombre}. ¿Tienes alguna duda?`
    : 'Pregúntame lo que quieras sobre esta carrera.';

  const panel = (
    <NarratorPanel
      clip={clip}
      panelId={career ? `${panelId}-voice` : panelId}
      playing={playing}
      unavailable={unavailable}
      transcriptOpen={transcriptOpen}
      onToggleSound={toggleSound}
      browserSpeaking={browserSpeaking}
      onToggleBrowserVoice={browserSpeech ? toggleBrowserVoice : undefined}
      onToggleTranscript={() => setTranscriptOpen((shown) => !shown)}
      onClose={closePanel}
      autoplayBlocked={autoplayBlocked}
    />
  );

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
        onClick={openFromTrigger}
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
        career ? (
          <div className={styles.panel} id={panelId} data-tab={tab}>
            <div className={styles.head}>
              <div className={styles.tabs} role="tablist" aria-label="Modos de Worky">
                <button
                  type="button"
                  role="tab"
                  id={`${panelId}-tab-voice`}
                  aria-controls={`${panelId}-voice-panel`}
                  aria-selected={tab === 'voice'}
                  className={tab === 'voice' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
                  onClick={() => setTab('voice')}
                >
                  🔊 Voz
                </button>
                <button
                  type="button"
                  role="tab"
                  id={`${panelId}-tab-chat`}
                  aria-controls={`${panelId}-chat-panel`}
                  aria-selected={tab === 'chat'}
                  className={tab === 'chat' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
                  onClick={() => setTab('chat')}
                >
                  💬 Preguntar
                </button>
              </div>
              <button type="button" className={styles.close} onClick={closePanel}>
                <span aria-hidden="true">✕</span>
                <span className={styles.srOnly}>Cerrar a Worky</span>
              </button>
            </div>
            {tab === 'voice' ? (
              <div role="tabpanel" id={`${panelId}-voice-panel`} aria-labelledby={`${panelId}-tab-voice`}>
                {panel}
              </div>
            ) : (
              <div
                role="tabpanel"
                id={`${panelId}-chat-panel`}
                aria-labelledby={`${panelId}-tab-chat`}
                className={styles.chatPane}
              >
                <p className={styles.greeting}>{greeting}</p>
                <CareerMiniChat career={career} compact />
              </div>
            )}
          </div>
        ) : panel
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

      {voicePill && (
        <div className={styles.voicePill} role="group" aria-label="Controles de voz de Worky">
          <button type="button" onClick={pauseVoice}>Pausar</button>
          <button type="button" onClick={muteVoice}>Silenciar</button>
        </div>
      )}
    </aside>
  );
}
