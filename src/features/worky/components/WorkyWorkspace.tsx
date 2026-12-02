'use client';

import React from 'react';
import { CareerArtwork } from './CareerArtwork';
import { CareerJourney } from './CareerJourney';
import { RIASEC_DIMENSIONS, RiasecCompass } from './RiasecCompass';
import { MOCK_PREGUNTAS } from '@/ai/mock-service';
import {
  interesesSituacionalesEnTexto,
  preferenciaDesdeTexto,
  riasecEnTexto,
  riasecPorcentajes,
} from '@/ai/senales';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  Clock3,
  Compass,
  Filter,
  Heart,
  Maximize2,
  Menu,
  Minus,
  MessageCircle,
  Plus,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import {
  AVISO_ORIENTACION,
  MAX_PREGUNTAS_DISCOVERY,
  type ChatMessage,
  type FichaCarrera,
  type PresentarPreguntaPayload,
  type ResponseMeta,
} from '@/ai/schemas';
import { CARRERAS } from '@/data/carreras';
import { PERFILES } from '@/data/perfiles';
import { formatPensionRange } from '@/domain/vocational/formatters';
import type {
  AreaCarrera,
  Carrera,
  CarreraId,
  EmitirRecomendacionesPayload,
} from '@/domain/vocational/types';
import {
  ChatClientError,
  fetchAiStatus,
  requestCareerAnswer,
  requestDiscoveryTurn,
  type AiStatus,
  type CareerAnswerResponse,
} from '@/features/worky/lib/chat-client';
import { CareerConsultant, chipsDeCarrera } from './CareerConsultant';
import { PrivacySeal } from './PrivacySeal';
import { limpiarChat, mensajeDeUsuario, metaConPrivacidad } from '@/features/worky/lib/chat-state';
import { buscarCarreraPorTexto } from '@/ai/fichas';
import {
  getDemoRecommendations,
  mapRecommendationPayload,
} from '@/features/worky/lib/recommendations';

type View = 'home' | 'chat' | 'explore' | 'results' | 'route' | 'career';
const ASSET = '/assets/worky-v6';
const AREA_ISLANDS: Record<AreaCarrera, string> = {
  Tecnología: `${ASSET}/islas/tecnologia.webp`,
  Ingeniería: `${ASSET}/islas/ingenieria.webp`,
  Salud: `${ASSET}/islas/salud.webp`,
  Negocios: `${ASSET}/islas/negocios.webp`,
  'Sociales y comunicación': `${ASSET}/islas/ciencias.webp`,
  'Arte y diseño': `${ASSET}/islas/arte-diseno.webp`,
  Industria: `${ASSET}/islas/educacion.webp`,
  Servicios: `${ASSET}/islas/servicios.webp`,
};
const AREA_ICONS: Record<AreaCarrera, string> = {
  Tecnología: '⌘',
  Ingeniería: '⚙',
  Salud: '✚',
  Negocios: '↗',
  'Sociales y comunicación': '◉',
  'Arte y diseño': '✿',
  Industria: '⌁',
  Servicios: '◇',
};
const AREAS = Object.keys(AREA_ISLANDS) as AreaCarrera[];
const HOME_AREAS = [
  { area: 'Tecnología', image: '02724a13f232bc8f.webp' },
  { area: 'Ingeniería', image: 'ffd8ec3fad98025b.webp' },
  { area: 'Salud', image: '2ada5c48e5ffef07.webp' },
  { area: 'Negocios', image: 'c4c96a3e2ee09390.webp' },
] as const;
function CareerCard({
  career,
  index,
  saved,
  expanded,
  reason,
  onOpen,
  onToggleSave,
  onToggleExpand,
}: {
  career: Carrera;
  index: number;
  saved: boolean;
  expanded: boolean;
  reason?: string;
  onOpen: (career: Carrera) => void;
  onToggleSave: (id: CarreraId) => void;
  onToggleExpand: (id: CarreraId) => void;
}) {
  return (
    <motion.article
      className="worky-career-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 6) * 0.075, duration: 0.42 }}
      layout
    >
      <button className="worky-card-image" onClick={() => onOpen(career)} aria-label={`Explorar ${career.nombre}`}>
        <CareerArtwork id={career.id} />
      </button>
      <div className="worky-card-content">
        <span className="worky-eyebrow">{career.area}</span>
        <h3>{career.nombre}</h3>
        <p>{career.resumenSimple}</p>
        <div className="worky-card-meta">
          <span><Clock3 size={14} /> {career.duracionAnios} años</span>
          <span>{career.tipo}</span>
        </div>
        <p className="worky-card-cost">{formatPensionRange(career)}</p>
        {reason && <div className="worky-card-match"><b>Por qué aparece</b><p>{reason}</p></div>}
        <button className="worky-expand-button" onClick={() => onToggleExpand(career.id)} aria-expanded={expanded}>
          {expanded ? 'Cerrar detalles' : 'Por qué explorarla'} <ChevronLeft size={14} />
        </button>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div className="worky-card-expanded" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <p>{career.temasClaveSimple[0]?.explicacion ?? career.resumenSimple}</p>
              <span>{career.cursosRelacionados.slice(0, 2).join(' · ')}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="worky-card-actions">
          <button className="worky-button worky-button-primary" onClick={() => onOpen(career)}>
            Ver ruta <ArrowRight size={16} />
          </button>
          <button
            className={`worky-icon-button ${saved ? 'is-saved' : ''}`}
            onClick={() => onToggleSave(career.id)}
            aria-label={saved ? 'Quitar de mi ruta' : 'Guardar en mi ruta'}
            aria-pressed={saved}
          >
            <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function WorkyWorkspace({
  recommendationPayload,
}: {
  recommendationPayload?: EmitirRecomendacionesPayload | null;
}) {
  const [view, setView] = useState<View>('home');
  const [selectedArea, setSelectedArea] = useState<AreaCarrera | null>(null);
  const [selectedCareerId, setSelectedCareerId] = useState<CarreraId>(CARRERAS[0].id);
  const [mapZoom, setMapZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [savedIds, setSavedIds] = useState<CarreraId[]>([]);
  const [visitedIds, setVisitedIds] = useState<CarreraId[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [profileId, setProfileId] = useState('');
  const [expandedCareerId, setExpandedCareerId] = useState<CarreraId | null>(null);
  const [draft, setDraft] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [hasSeenResults, setHasSeenResults] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentPregunta, setCurrentPregunta] = useState<PresentarPreguntaPayload | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [recommendations, setRecommendations] = useState<EmitirRecomendacionesPayload | null>(null);
  const [resultFichas, setResultFichas] = useState<FichaCarrera[]>([]);
  const [responseMeta, setResponseMeta] = useState<ResponseMeta | null>(null);
  const [chatMode, setChatMode] = useState<'discovery' | 'consultor'>('discovery');
  const [consultorSearch, setConsultorSearch] = useState('');
  const [consultorSelectedId, setConsultorSelectedId] = useState<CarreraId>(CARRERAS[0].id);
  const [consultorMessages, setConsultorMessages] = useState<ChatMessage[]>([]);
  const [consultorDraft, setConsultorDraft] = useState('');
  const [consultorAnswer, setConsultorAnswer] = useState<CareerAnswerResponse | null>(null);
  const [consultorLoading, setConsultorLoading] = useState(false);
  const [consultorError, setConsultorError] = useState('');
  const lastConsultorRequest = useRef<ChatMessage[] | null>(null);
  /** PII already redacted on this device; the server never sees it. */
  const piiLocal = useRef(false);
  const lastDiscoveryRequest = useRef<{ messages: ChatMessage[]; resultadoDirecto: boolean } | null>(null);
  const discoveryRequestId = useRef(0);
  const prefersReducedMotion = useReducedMotion();
  const mapDetailRef = useRef<HTMLDivElement>(null);
  const mascotSource = (pose: string) =>
    `${ASSET}/${pose}.${motionPaused || prefersReducedMotion ? 'still.webp' : 'gif'}`;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 45, damping: 20, mass: 0.6 });
  const parallaxY = useSpring(pointerY, { stiffness: 45, damping: 20, mass: 0.6 });
  const [debug, setDebug] = useState(false);

  const selectedCareer = CARRERAS.find((career) => career.id === selectedCareerId) ?? CARRERAS[0];
  const consultorCareer = CARRERAS.find((career) => career.id === consultorSelectedId) ?? CARRERAS[0];
  const consultorChips = useMemo(() => chipsDeCarrera(consultorCareer), [consultorCareer]);
  const discoveryCareerCue = useMemo(() => {
    const latestUserMessage = [...chatMessages].reverse().find((message) => message.role === 'user');
    return latestUserMessage ? buscarCarreraPorTexto(latestUserMessage.content) : undefined;
  }, [chatMessages]);
  const immersiveCareer = view === 'career';
  const activeProfile = PERFILES.find((profile) => profile.id === profileId);
  const effectiveRecommendationPayload = recommendations ?? recommendationPayload ?? null;
  const userMessages = chatMessages.filter((message) => message.role === 'user');
  const userTurns = Math.max(answers.length, userMessages.length - 1);
  const canRequestDirectResult = Boolean(activeProfile) || userTurns >= 3;
  const liveRiasec = useMemo(
    () => riasecPorcentajes(chatMessages, activeProfile),
    [chatMessages, activeProfile]
  );
  const liveSignals = useMemo(() => {
    const text = answers.join('. ');
    const intereses = interesesSituacionalesEnTexto(text);
    const pref = preferenciaDesdeTexto(text);
    return {
      intereses,
      preferenceSummary:
        pref.soloPublicaOBeca
          ? 'Opción pública o con beca'
          : pref.preferenciaDuracion === 'corta'
            ? 'Preferencia: carrera corta (~3 años)'
            : pref.preferenciaDuracion === 'larga'
              ? 'Preferencia: universidad (5+ años)'
              : activeProfile
                ? `${activeProfile.preferencia} · S/ ${activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')}/mes`
                : undefined,
    };
  }, [answers, activeProfile]);
  const lastAnswerFeedback = useMemo(() => {
    const latest = answers[answers.length - 1];
    if (!latest) return '';
    const riasec = riasecEnTexto(latest);
    const topCodes = Object.entries(riasec)
      .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
      .slice(0, 2)
      .map(([code]) => RIASEC_DIMENSIONS.find((d) => d.code === code)?.name ?? code);
    if (topCodes.length > 0) {
      return `Suma señal ${topCodes.join(' + ')} a tu brújula`;
    }
    const pref = preferenciaDesdeTexto(latest);
    if (pref.soloPublicaOBeca) return 'Filtro práctico: prioridad opción pública o beca';
    if (pref.preferenciaDuracion !== 'indiferente') {
      return `Filtro práctico: duración ${pref.preferenciaDuracion}`;
    }
    return '';
  }, [answers]);
  const aiStatusLabel = aiStatus
    ? aiStatus.ollamaDisponible && aiStatus.modeloInstalado
      ? `Ollama listo · ${aiStatus.model}`
      : aiStatus.provider === 'mock'
        ? 'Modo demo activo'
        : 'Modo respaldo activo'
    : 'Conectando con el asistente…';
  const recommendationSignals = [
    ...(activeProfile?.intereses ?? []),
    ...(activeProfile?.fortalezas ?? []),
    ...answers,
  ];
  const demoRecommendations = useMemo(
    () => getDemoRecommendations(recommendationSignals),
    [activeProfile, answers]
  );
  const backendRecommendations = useMemo(
    () => effectiveRecommendationPayload ? mapRecommendationPayload(effectiveRecommendationPayload) : null,
    [effectiveRecommendationPayload]
  );
  const resultRecommendations = backendRecommendations
    ? backendRecommendations.ok ? backendRecommendations.recommendations : []
    : demoRecommendations;
  const filteredCareers = useMemo(
    () =>
      CARRERAS.filter((career) => {
        const matchesArea = !selectedArea || career.area === selectedArea;
        const matchesType = !typeFilter || career.tipo === typeFilter;
        const searchText = `${career.nombre} ${career.area} ${career.interesesAfines.join(' ')}`
          .toLocaleLowerCase('es');
        return matchesArea && matchesType && (!search || searchText.includes(search.toLocaleLowerCase('es')));
      }),
    [search, selectedArea, typeFilter]
  );
  const areaCareers = selectedArea ? filteredCareers : [];

  useEffect(() => {
    let active = true;
    fetchAiStatus({ warmup: true })
      .then((status) => {
        if (active) setAiStatus(status);
      })
      .catch(() => {
        if (active) setAiStatus(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Diagnostic view only: `?debug=1` opens the technical badges and status.
  // The initial state stays false so the server never renders them.
  useEffect(() => {
    setDebug(new URLSearchParams(window.location.search).get('debug') === '1');
  }, []);

  function navigate(nextView: View) {
    setView(nextView);
    if (nextView === 'results') setHasSeenResults(true);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'instant' : 'smooth' });
  }

  function openCareer(career: Carrera) {
    setSelectedCareerId(career.id);
    setVisitedIds((current) => current.includes(career.id) ? current : [...current, career.id]);
    navigate('career');
  }

  function handleHeroPointerMove(event: PointerEvent<HTMLElement>) {
    if (prefersReducedMotion || motionPaused || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * -16);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -10);
  }

  function toggleSaved(id: CarreraId) {
    setSavedIds((current) => current.includes(id) ? current.filter((saved) => saved !== id) : [...current, id]);
  }

  async function runDiscovery(messages: ChatMessage[], resultadoDirecto = false) {
    const requestId = ++discoveryRequestId.current;
    setChatLoading(true);
    setChatError('');
    lastDiscoveryRequest.current = { messages, resultadoDirecto };
    try {
      const result = await requestDiscoveryTurn({
        mode: 'discovery',
        messages,
        activeProfileId: activeProfile?.id,
        resultadoDirecto: resultadoDirecto || undefined,
      });
      if (requestId !== discoveryRequestId.current) return;
      setResponseMeta(metaConPrivacidad(result.meta, piiLocal.current));
      if (result.type === 'pregunta') {
        setCurrentPregunta(result.pregunta);
        setChatMessages([...messages, { role: 'assistant', content: result.pregunta.pregunta }]);
      } else {
        setCurrentPregunta(null);
        setChatMessages([
          ...messages,
          { role: 'assistant', content: result.recomendaciones.resumenHallazgos },
        ]);
        setRecommendations(result.recomendaciones as EmitirRecomendacionesPayload);
        setResultFichas(result.fichas);
        setHasSeenResults(true);
        navigate('results');
      }
    } catch (error) {
      if (requestId !== discoveryRequestId.current) return;
      setChatError(
        error instanceof ChatClientError
          ? error.message
          : 'No pudimos conectar con el asistente. Revisa que /api/chat esté disponible.'
      );
    } finally {
      if (requestId === discoveryRequestId.current) setChatLoading(false);
    }
  }

  function beginDiscovery() {
    discoveryRequestId.current += 1;
    const opening = MOCK_PREGUNTAS[0];
    setAnswers([]);
    setDraft('');
    setChatMessages([
      { role: 'user', content: 'Hola, quiero descubrir qué estudiar.' },
      { role: 'assistant', content: opening.pregunta },
    ]);
    setCurrentPregunta(opening);
    setChatLoading(false);
    setChatError('');
    setRecommendations(null);
    setResultFichas([]);
    setResponseMeta(null);
    lastDiscoveryRequest.current = null;
  }

  function openChat() {
    if (chatMessages.length === 0) {
      beginDiscovery();
    }
    navigate('chat');
  }

  function startChat() {
    setChatMode('discovery');
    beginDiscovery();
    navigate('chat');
  }

  function submitAnswer(value = draft) {
    if (!value.trim() || chatLoading) return;
    const { message, piiDetectada } = mensajeDeUsuario(value);
    if (piiDetectada) piiLocal.current = true;
    setAnswers((current) => [...current, message.content]);
    setDraft('');
    void runDiscovery([...chatMessages, message]);
  }

  function handleAnswerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitAnswer();
  }

  function requestDirectResult() {
    if (chatLoading) return;
    const messages = chatMessages.length
      ? chatMessages
      : [{ role: 'user' as const, content: 'Quiero ver opciones directamente.' }];
    void runDiscovery(messages, true);
  }

  function retryLastDiscovery() {
    const last = lastDiscoveryRequest.current;
    if (last && !chatLoading) void runDiscovery(last.messages, last.resultadoDirecto);
  }

  async function runConsultor(messages: ChatMessage[]) {
    setConsultorLoading(true);
    setConsultorError('');
    lastConsultorRequest.current = messages;
    try {
      // `requestCareerAnswer` validates the ChatResponse contract with zod before
      // the panel ever sees the answer.
      const result = await requestCareerAnswer({
        mode: 'career_qa',
        activeCarreraId: consultorSelectedId,
        messages,
      });
      setConsultorAnswer({ ...result, meta: metaConPrivacidad(result.meta, piiLocal.current) });
      setConsultorMessages([...messages, { role: 'assistant', content: result.respuesta.texto }]);
    } catch (error) {
      setConsultorError(
        error instanceof ChatClientError
          ? error.message
          : 'No pudimos conectar con el asistente. Revisa que /api/chat esté disponible.'
      );
    } finally {
      setConsultorLoading(false);
    }
  }

  function sendConsultor(raw: string) {
    if (!raw.trim() || consultorLoading) return;
    const { message, piiDetectada } = mensajeDeUsuario(raw);
    if (piiDetectada) piiLocal.current = true;
    setConsultorDraft('');
    void runConsultor([...consultorMessages, message]);
  }

  function retryConsultor() {
    const last = lastConsultorRequest.current;
    if (last && !consultorLoading) void runConsultor(last);
  }

  function openConsultor(career: Carrera) {
    setConsultorSelectedId(career.id);
    setConsultorMessages([]);
    setConsultorAnswer(null);
    setConsultorError('');
    setConsultorDraft('');
    lastConsultorRequest.current = null;
    setChatMode('consultor');
  }

  function selectConsultorCareer(id: CarreraId) {
    setConsultorSelectedId(id);
    setConsultorMessages([]);
    setConsultorAnswer(null);
    setConsultorError('');
    setConsultorDraft('');
    lastConsultorRequest.current = null;
  }

  function clearConsultorConversation() {
    piiLocal.current = false;
    const cleared = limpiarChat();
    setConsultorMessages(cleared.messages);
    setConsultorAnswer(null);
    setConsultorError('');
    setConsultorDraft('');
    lastConsultorRequest.current = null;
  }

  function clearDiscoveryConversation() {
    piiLocal.current = false;
    const cleared = limpiarChat();
    setChatMessages(cleared.messages);
    setCurrentPregunta(cleared.pregunta);
    setRecommendations(cleared.recomendaciones);
    setResponseMeta(cleared.meta);
    setAnswers([]);
    setDraft('');
    setResultFichas([]);
    setChatError('');
    lastDiscoveryRequest.current = null;
    discoveryRequestId.current += 1;
    beginDiscovery();
  }

  function renderHome() {
    return (
      <>
        <section className="worky-hero" onPointerMove={handleHeroPointerMove} onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}>
          <motion.div className="worky-hero-backdrop" style={{ x: parallaxX, y: parallaxY }} />
          <svg className="worky-hero-path" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <motion.path d="M25 350 C160 320 155 180 295 195 S455 410 565 350 S700 130 810 180 S920 290 1000 250" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, ease: 'easeInOut', delay: 0.35 }} />
          </svg>
          <motion.div className="worky-hero-copy" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
            <span className="worky-eyebrow"><Sparkles size={14} /> Descubre tu próximo capítulo</span>
            <h1>Tu futuro no tiene <span>un solo camino.</span></h1>
            <p>Más que un chatbot, tu compañero de viaje hacia el futuro. Descubre lo que te mueve y explora profesiones antes de elegir.</p>
            <div className="worky-actions">
              <button className="worky-button worky-button-primary" onClick={startChat}>
                Comenzar mi exploración <ArrowRight size={17} />
              </button>
              <button className="worky-button worky-button-glass" onClick={() => setShowHowItWorks((open) => !open)}>
                <span className="worky-play-icon">▶</span> Ver cómo funciona
              </button>
            </div>
            {showHowItWorks && (
              <div className="worky-how-it-works">
                Conócete, explora opciones reales del catálogo y guarda tus favoritas para conversar sobre ellas.
              </div>
            )}
          </motion.div>
          <div className="worky-hero-bottom">
            <button onClick={startChat}><Compass size={17} /> Conócete <small>Descubre tus intereses</small></button>
            <button onClick={() => navigate('explore')}><Sparkles size={17} /> Explora <small>Conoce rutas y profesiones</small></button>
            <button onClick={() => navigate('route')}><Bookmark size={17} /> Mi ruta <small>Revisa tus carreras guardadas</small></button>
          </div>
        </section>
        <section className="worky-section">
          <div className="worky-section-heading">
            <div><span className="worky-eyebrow">Una experiencia diferente</span><h2>Conversa. Explora. Decide.</h2></div>
            <button className="worky-text-button" onClick={() => navigate('explore')}>Explorar carreras <ArrowRight size={15} /></button>
          </div>
          <div className="worky-feature-grid">
            <article className="worky-feature-card"><span>01</span><Compass /><h3>Conoce tus fortalezas</h3><p>Una conversación sencilla, sin exámenes ni etiquetas.</p></article>
            <article className="worky-feature-card"><span>02</span><Sparkles /><h3>Explora otros mundos</h3><p>Descubre actividades y escenarios de cada profesión.</p></article>
            <article className="worky-feature-card"><span>03</span><Bookmark /><h3>Decide con información</h3><p>Compara alternativas y conversa con tu familia.</p></article>
          </div>
        </section>
        <section className="worky-section">
          <div className="worky-section-heading">
            <div><span className="worky-eyebrow">Áreas profesionales</span><h2>Entra en otros mundos.</h2></div>
            <button className="worky-button worky-button-glass" onClick={() => navigate('explore')}>Ver las 40 opciones <ArrowRight size={15} /></button>
          </div>
          <div className="worky-area-preview">
            {HOME_AREAS.map(({ area, image }) => (
              <button key={area} className="worky-area-preview-card" onClick={() => { setSelectedArea(area); navigate('explore'); }}>
                <img src={`${ASSET}/${image}`} alt="" /><span>{area}</span><ArrowRight size={16} />
              </button>
            ))}
          </div>
        </section>
      </>
    );
  }

  function renderChat() {
    const isWriting = Boolean(draft.trim());
    const questionNumber = currentPregunta?.numeroPregunta
      ?? Math.min(userTurns, MAX_PREGUNTAS_DISCOVERY);
    const progress = currentPregunta
      ? ((currentPregunta.numeroPregunta - 1) / MAX_PREGUNTAS_DISCOVERY) * 100
      : 0;
    const questionPose = chatLoading
      ? '4b828211f3fd86df'
      : isWriting ? '9d35591919f5b771'
      : questionNumber <= 1 ? '12a347f86a9c308c' : '4b828211f3fd86df';
    const companionPose = userTurns > 1 ? '2dfc0e02a7c4309f' : 'fcfffe12ea49c46f';
    const historyMessages = chatMessages.filter((message, index) => {
      const isLast = index === chatMessages.length - 1;
      return !(isLast && message.role === 'assistant');
    });
    return (
      <section className="worky-chat-page">
        <div className="worky-page-heading">
          <div><span className="worky-eyebrow">01 / Descubrimiento</span><h1>Conversemos un poco</h1></div>
          <button className="worky-button worky-button-glass" onClick={startChat}>Reiniciar</button>
        </div>
        <div className="worky-chat-modes" role="group" aria-label="Modo de conversación">
          <button
            type="button"
            aria-pressed={chatMode === 'discovery'}
            className={`worky-chat-mode ${chatMode === 'discovery' ? 'active' : ''}`}
            onClick={() => setChatMode('discovery')}
          >
            1. Descubrir mi ruta (RIASEC)
          </button>
          <button
            type="button"
            aria-pressed={chatMode === 'consultor'}
            className={`worky-chat-mode ${chatMode === 'consultor' ? 'active' : ''}`}
            onClick={() => setChatMode('consultor')}
          >
            2. Consultar una carrera (40 fichas)
          </button>
        </div>
        {chatMode === 'consultor' ? (
          <CareerConsultant
            careers={CARRERAS}
            search={consultorSearch}
            onSearchChange={setConsultorSearch}
            selectedId={consultorSelectedId}
            onSelectCareer={selectConsultorCareer}
            chips={consultorChips}
            messages={consultorMessages}
            answer={consultorAnswer}
            meta={consultorAnswer?.meta ?? null}
            loading={consultorLoading}
            error={consultorError}
            draft={consultorDraft}
            onDraftChange={setConsultorDraft}
            onSend={sendConsultor}
            onClear={clearConsultorConversation}
            onRetry={retryConsultor}
            debug={debug}
          />
        ) : (
        <>
        <details className="worky-profile-loader">
          <summary>Probar con un perfil de ejemplo</summary>
          <div className="worky-profile-loader-content">
            <label htmlFor="demo-profile">Perfil de muestra</label>
            <select id="demo-profile" value={profileId} onChange={(event) => setProfileId(event.target.value)}>
              <option value="">Sin perfil seleccionado</option>
              {PERFILES.map((profile) => <option key={profile.id} value={profile.id}>{profile.id} · {profile.edad} años · {profile.ciudad}</option>)}
            </select>
            {activeProfile && (
              <div className="worky-profile-preview">
                <p><b>{activeProfile.id} · {activeProfile.edad} años · {activeProfile.grado}</b>{activeProfile.ciudad} · Presupuesto de referencia: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')}/mes</p>
                <p><b>Intereses:</b> {activeProfile.intereses.join(' · ')}</p>
                <p><b>Fortalezas:</b> {activeProfile.fortalezas.join(' · ')}</p>
                <p><b>Preocupación:</b> {activeProfile.preocupacion}</p>
                <button className="worky-button worky-button-primary" onClick={requestDirectResult} disabled={chatLoading}>
                  Ver mis opciones ahora <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </details>
        <div className="worky-chat-progress">
          <span>
            {chatLoading
              ? 'Worky está preparando la siguiente escena…'
              : `Escena ${questionNumber} de ${MAX_PREGUNTAS_DISCOVERY} · ${currentPregunta?.esRestriccionPractica ? 'Filtro de realidad' : 'Dilema RIASEC'}`}
          </span>
          <div><i style={{ width: `${Math.min(100, Math.max(8, (questionNumber / MAX_PREGUNTAS_DISCOVERY) * 100))}%` }} /></div>
        </div>
        <div className="worky-chat-layout">
          <div className="worky-chat-panel">
            <div className="worky-chat-history">
              {historyMessages
                .filter((_, index) => index > 0)
                .map((message, index) => (
                  <div className={`worky-chat-turn ${message.role === 'assistant' ? 'is-assistant' : ''}`} key={`${message.role}-${index}`}>
                    {message.role === 'assistant' ? <p>{message.content}</p> : <span>{message.content}</span>}
                  </div>
                ))}
            </div>
            {lastAnswerFeedback && (
              <div className="worky-riasec-feedback" aria-live="polite">
                <Sparkles size={13} /> {lastAnswerFeedback}
              </div>
            )}
            <motion.div
              key={questionNumber + (chatLoading ? '-loading' : '')}
              className="worky-chat-message"
              initial={motionPaused || prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              aria-live="polite"
            >
              <img src={mascotSource(questionPose)} alt="" />
              <div>
                <strong>Worky</strong>
                <p>
                  {chatLoading
                    ? 'Analizando tu elección y preparando la siguiente escena…'
                    : chatError
                      ? 'No pude responder. Revisa la conexión y reintenta.'
                      : currentPregunta?.pregunta ?? 'Preparando tus opciones…'}
                </p>
              </div>
            </motion.div>
            {chatError && (
              <div className="worky-error-notice" role="alert">
                {chatError}
                <button className="worky-text-button" onClick={retryLastDiscovery} disabled={chatLoading}>
                  Reintentar
                </button>
              </div>
            )}
            {currentPregunta && !chatLoading && (
              <div className="worky-quick-replies">
                {currentPregunta.opcionesRapidas.map((choice, index) => (
                  <button key={choice} onClick={() => submitAnswer(choice)}>
                    <span className="worky-choice-badge">{['A', 'B', 'C', 'D'][index] ?? index + 1}</span>
                    <span className="worky-choice-text">{choice}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            )}
            {!currentPregunta && recommendations && !chatLoading && (
              <div className="worky-actions">
                <button className="worky-button worky-button-primary" onClick={() => navigate('results')}>
                  Ver mis rutas <ArrowRight size={16} />
                </button>
              </div>
            )}
            {discoveryCareerCue && !chatLoading && (
              <button
                type="button"
                className="worky-career-cue"
                onClick={() => openConsultor(discoveryCareerCue)}
              >
                Consultar {discoveryCareerCue.nombre} <ArrowRight size={14} />
              </button>
            )}
            <form className="worky-chat-input" onSubmit={handleAnswerSubmit}>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={chatLoading ? 'Espera la respuesta de Worky…' : 'O escribe libremente cómo actuarías tú…'}
                aria-label="Tu respuesta"
                maxLength={1000}
                disabled={chatLoading}
              />
              <button type="submit" aria-label="Enviar respuesta" disabled={!isWriting || chatLoading}><Send size={18} /></button>
            </form>
            <button
              type="button"
              className="worky-text-button worky-direct-result"
              onClick={requestDirectResult}
              disabled={chatLoading}
            >
              {canRequestDirectResult ? 'Ver resultado directo ahora' : 'Ver resultado directo (con lo que ya contaste)'}
              <ArrowRight size={14} />
            </button>
            <p className="worky-note">
              {debug && (
                <>
                  <span className={`worky-ai-status ${aiStatus?.ollamaDisponible && aiStatus.modeloInstalado ? 'is-ready' : 'is-fallback'}`}>
                    {aiStatusLabel}
                  </span>{' '}
                </>
              )}
              {AVISO_ORIENTACION}
            </p>
            {/* The seeded greeting is not a learner message: keep the seal discreet until a real turn. */}
            <PrivacySeal
              protegida={responseMeta?.privacidadProtegida === true}
              hasMessages={userTurns >= 1}
              onClear={clearDiscoveryConversation}
            />
          </div>
          <aside className="worky-chat-aside">
            <img src={mascotSource(companionPose)} alt="Worky, tu asistente de orientación" />
            <span className="worky-eyebrow">{activeProfile ? `Perfil ficticio ${activeProfile.id}` : 'Tu brújula en vivo'}</span>
            <h3>{activeProfile ? `${activeProfile.edad} años · ${activeProfile.ciudad}` : 'Tu perfil toma forma'}</h3>
            <p>{activeProfile ? activeProfile.preocupacion : 'Cada dilema ilumina tu estilo de trabajo y viabilidad real.'}</p>
            <RiasecCompass scores={liveRiasec} preferenceSummary={liveSignals.preferenceSummary} />
            <div className="worky-profile-chips">
              {(activeProfile?.intereses ?? (liveSignals.intereses.length ? liveSignals.intereses : answers.length ? answers : ['Intereses por descubrir'])).slice(0, 4).map((answer) => <span key={answer}>{answer}</span>)}
            </div>
            {activeProfile && <p className="worky-profile-budget">Presupuesto: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')} / mes</p>}
          </aside>
        </div>
        </>
        )}
      </section>
    );
  }

  function renderExplore() {
    return (
      <section className="worky-explore-page">
        <div className="worky-page-heading">
          <div><span className="worky-eyebrow"><Compass size={14} /> Mapa vocacional</span><h1>Explora las <span>8 áreas profesionales</span></h1><p>Recorre el mapa, conoce cada área y encuentra caminos que conectan contigo.</p></div>
        </div>
        <div className="worky-explore-layout">
          <aside className="worky-filter-panel">
            <span className="worky-eyebrow"><Filter size={14} /> Filtrar exploración</span>
            <label className="worky-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar carreras" /></label>
            <strong>Área profesional</strong>
            <div className="worky-filter-chips">
              <button className={!selectedArea ? 'active' : ''} onClick={() => setSelectedArea(null)}>Todas</button>
              {AREAS.map((area) => <button key={area} className={selectedArea === area ? 'active' : ''} onClick={() => setSelectedArea(selectedArea === area ? null : area)}>{area}</button>)}
            </div>
            <label className="worky-select-label">Tipo de formación
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="">Todas</option><option value="Carrera universitaria">Carrera universitaria</option><option value="Programa técnico">Programa técnico</option>
              </select>
            </label>
            <button className="worky-clear-filters" onClick={() => { setSelectedArea(null); setTypeFilter(''); setSearch(''); }}>Limpiar filtros</button>
          </aside>
          <div className="worky-map-panel">
            <div className="worky-map-visual">
              <div className="worky-map-intro"><span>Archipiélago vocacional</span><strong>Elige una isla para comenzar</strong></div>
              <svg className="worky-map-route" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
                <motion.path d="M100 118 C190 32 275 72 330 136 S435 236 520 176 S658 56 748 112 S918 202 835 286 S650 292 625 374 S490 530 395 445 S230 322 145 390" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.8, ease: 'easeInOut' }} />
              </svg>
              <div className="worky-map-zoom">
                <button aria-label="Acercar mapa" onClick={() => setMapZoom((zoom) => Math.min(1.2, Number((zoom + 0.05).toFixed(2))))}><Plus size={15} /></button>
                <button aria-label="Alejar mapa" onClick={() => setMapZoom((zoom) => Math.max(0.9, Number((zoom - 0.05).toFixed(2))))}><Minus size={15} /></button>
                <button aria-label="Restablecer mapa" onClick={() => setMapZoom(1)}><Maximize2 size={14} /></button>
              </div>
              <motion.div className="worky-area-map" animate={{ scale: mapZoom }} transition={{ type: 'spring', stiffness: 180, damping: 24 }}>
              {AREAS.map((area, index) => (
                <motion.button key={area} className={`worky-area-tile worky-island-${index + 1} ${selectedArea === area ? 'selected' : ''}`} aria-label={`Explorar la isla de ${area}`} aria-pressed={selectedArea === area} whileHover={{ y: -7, scale: 1.045 }} whileTap={{ scale: 0.97 }} onClick={() => {
                  setSelectedArea(area);
                  requestAnimationFrame(() => mapDetailRef.current?.focus());
                }}>
                  <span className="worky-island-glow" />
                  <img src={AREA_ISLANDS[area]} alt="" />
                  <span className="worky-island-copy"><span className="worky-area-symbol">{AREA_ICONS[area]}</span><b>{area}</b><small>{CARRERAS.filter((career) => career.area === area).length} carreras</small></span>
                  <span className="worky-island-number">{String(index + 1).padStart(2, '0')}</span>
                </motion.button>
              ))}
              </motion.div>
            </div>
            <div className="worky-map-detail" ref={mapDetailRef} tabIndex={-1} aria-label="Carreras de la isla">
              <div><span className="worky-eyebrow">{selectedArea ?? 'Mapa de posibilidades'}</span><h2>{selectedArea ? `${areaCareers.length} caminos para explorar` : '¿Qué te da curiosidad?'}</h2></div>
              <div className="worky-map-careers">
                {(selectedArea ? areaCareers : filteredCareers.slice(0, 4)).map((career) => (
                  <button key={career.id} onClick={() => openCareer(career)}><span>{career.nombre}<small>{career.tipo} · {career.duracionAnios} años</small></span><ArrowRight size={16} /></button>
                ))}
                {filteredCareers.length === 0 && <p>No encontramos carreras con esos filtros.</p>}
              </div>
            </div>
          </div>
        </div>
        <div className="worky-section-heading worky-catalog-heading"><div><span className="worky-eyebrow">Catálogo vocacional</span><h2>{filteredCareers.length} carreras para descubrir</h2></div></div>
        <div className="worky-career-grid">
          {filteredCareers.map((career, index) => (
            <CareerCard
              key={career.id}
              career={career}
              index={index}
              saved={savedIds.includes(career.id)}
              expanded={expandedCareerId === career.id}
              onOpen={openCareer}
              onToggleSave={toggleSaved}
              onToggleExpand={(id) => setExpandedCareerId((current) => current === id ? null : id)}
            />
          ))}
        </div>
      </section>
    );
  }

  function renderResults() {
    const sourceLabel = responseMeta?.source === 'model'
      ? 'Modelo local'
      : responseMeta?.source === 'fallback'
        ? 'Modo respaldo'
        : responseMeta?.source === 'mock'
          ? 'Modo demo'
          : 'Muestra';
    return (
      <section className="worky-results-page">
        <div className="worky-results-heading">
          <div><span className="worky-eyebrow"><Sparkles size={14} /> Resultados de tu conversación</span><h1>Tus rutas <span>sugeridas</span></h1><p>Opciones pensadas según lo que nos contaste en tu conversación.</p></div>
          <img src={effectiveRecommendationPayload ? mascotSource('3dc51654daaf25e3') : `${ASSET}/523d82d431270564.webp`} alt="" />
        </div>
        {debug && responseMeta && responseMeta.source !== 'mock' && (
          <div className="worky-source-badge" data-source={responseMeta.source}>
            <strong>{sourceLabel}</strong>
            <span>{responseMeta.model ?? 'modelo local'} · {responseMeta.latencyMs} ms</span>
            {responseMeta.toolCalls.length > 0 && <span>Herramientas: {responseMeta.toolCalls.join(' → ')}</span>}
            {responseMeta.fallbackReason && <span>Motivo del respaldo: {responseMeta.fallbackReason}</span>}
          </div>
        )}
        {effectiveRecommendationPayload
          ? backendRecommendations?.ok
            ? null
            : backendRecommendations && <div className="worky-error-notice" role="alert">No pudimos preparar tus opciones. Intenta de nuevo en unos minutos.</div>
          : <div className="worky-demo-notice">Sugerencias de muestra · No son recomendaciones personalizadas. Los datos de carreras provienen del catálogo del proyecto.</div>}
        {activeProfile && <div className="worky-profile-summary"><b>Perfil ficticio {activeProfile.id}</b><span>{activeProfile.edad} años · {activeProfile.ciudad}</span><span>Intereses: {activeProfile.intereses.join(' · ')}</span><span>Presupuesto indicado: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')}/mes</span></div>}
        {/* The human summary stays; only the redundant green notice above was removed. */}
        {backendRecommendations?.ok && effectiveRecommendationPayload && (
          <div className="worky-backend-summary">
            <p>{effectiveRecommendationPayload.resumenHallazgos}</p>
            <p><b>Para conversar en familia:</b> {effectiveRecommendationPayload.invitacionFamilia}</p>
          </div>
        )}
        {!effectiveRecommendationPayload && <p className="worky-results-explanation">Opciones de ejemplo para ir explorando. Conversa con Worky para afinarlas según tus intereses.</p>}
        {resultFichas.length > 0 && (
          <div className="worky-official-fichas" aria-label="Datos oficiales de las carreras recomendadas">
            <p className="worky-eyebrow">Ficha oficial del catálogo</p>
            {resultFichas.map((ficha) => (
              <div key={ficha.id} className="worky-official-ficha">
                <h3>{ficha.nombre}</h3>
                <p><b>Duración:</b> {ficha.duracionAnios} años · {ficha.tipo}</p>
                <p><b>Pensión mensual:</b> {ficha.pensionTexto}</p>
                <p><b>Salidas laborales:</b> {ficha.salidasLaborales.join(' · ')}</p>
              </div>
            ))}
          </div>
        )}
        <div className="worky-career-grid worky-results-grid">
          {resultRecommendations.map(({ career, reason }, index) => (
            <CareerCard
              key={career.id}
              career={career}
              index={index}
              saved={savedIds.includes(career.id)}
              expanded={expandedCareerId === career.id}
              reason={reason}
              onOpen={openCareer}
              onToggleSave={toggleSaved}
              onToggleExpand={(id) => setExpandedCareerId((current) => current === id ? null : id)}
            />
          ))}
        </div>
        <div className="worky-bottom-cta"><span>¿Quieres ver más opciones?</span><button className="worky-button worky-button-primary" onClick={() => navigate('explore')}>Explorar más carreras <ArrowRight size={16} /></button></div>
      </section>
    );
  }

  function renderRoute() {
    const savedCareers = CARRERAS.filter((career) => savedIds.includes(career.id));
    const visitedCareers = CARRERAS.filter((career) => visitedIds.includes(career.id));
    const journeySteps = [
      ['Conócete', answers.length > 0 || activeProfile !== undefined],
      ['Explora', visitedIds.length > 0 || selectedArea !== null],
      ['Descubre', hasSeenResults],
      ['Tu ruta', savedIds.length > 0],
    ] as const;
    const routeSignals = [
      ...(activeProfile?.intereses ?? []),
      ...(activeProfile?.fortalezas ?? []),
      ...answers,
    ];
    return (
      <section className="worky-route-page">
        <div className="worky-route-hero">
          <div><span className="worky-eyebrow"><Sparkles size={14} /> Mi ruta personal</span><h1>Tu ruta <span>vocacional</span></h1><p>Un resumen de tu viaje en Worky. Guarda opciones y continúa explorando a tu ritmo.</p><div className="worky-actions"><button className="worky-button worky-button-primary" onClick={() => window.print()}><Bookmark size={16} /> Guardar mi ruta</button><button className="worky-button worky-button-glass" onClick={() => navigate('explore')}>Seguir explorando <ArrowRight size={16} /></button></div></div>
          <img src={mascotSource('2dfc0e02a7c4309f')} alt="Worky acompaña tu ruta vocacional" />
        </div>
        <div className="worky-journey-timeline">
          <svg viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true"><motion.path d="M20 25 H980" initial={{ pathLength: 0 }} animate={{ pathLength: hasSeenResults ? 1 : Math.max(0.08, visitedIds.length / 4) }} transition={{ duration: 1.2 }} /></svg>
          {journeySteps.map(([label, complete], index) => <div key={label} className={complete ? 'complete' : ''}><span>{complete ? <Check size={16} /> : index + 1}</span><b>{label}</b><small>{complete ? 'Completado' : 'Por explorar'}</small></div>)}
        </div>
        <div className="worky-route-grid">
          <article className="worky-route-card"><span className="worky-route-icon"><Compass /></span><h3>Intereses detectados</h3><p>Lo que te motiva y disfrutas.</p><div className="worky-route-tags">{(routeSignals.length ? routeSignals.slice(0, 5) : ['Intereses por descubrir']).map((answer) => <span key={answer}>{answer}</span>)}</div>{activeProfile && <p className="worky-route-meta">Perfil ficticio {activeProfile.id} · {activeProfile.ciudad}</p>}</article>
          <article className="worky-route-card"><span className="worky-route-icon"><Heart /></span><h3>Carreras guardadas</h3><p>Tus opciones favoritas hasta ahora.</p>{savedCareers.length ? savedCareers.map((career) => <button className="worky-saved-row" key={career.id} onClick={() => openCareer(career)}>{career.nombre}<ArrowRight size={15} /></button>) : <p>Aún no has guardado carreras. Explora el catálogo para agregar opciones.</p>}</article>
          <article className="worky-route-card"><span className="worky-route-icon"><Compass /></span><h3>Carreras exploradas</h3><p>Escenarios profesionales que ya visitaste.</p>{visitedCareers.length ? visitedCareers.map((career) => <button className="worky-saved-row" key={career.id} onClick={() => openCareer(career)}>{career.nombre}<ArrowRight size={15} /></button>) : <p>Aún no has abierto una carrera. Puedes empezar por cualquiera de las ocho áreas.</p>}</article>
          <article className="worky-route-card"><span className="worky-route-icon"><Compass /></span><h3>Próximos pasos</h3><p>Ideas para conversar y seguir explorando.</p><ul><li>Investiga requisitos y pensiones vigentes.</li><li>Conversa con tu familia o un orientador.</li><li>Compara alternativas antes de decidir.</li></ul></article>
        </div>
        <p className="worky-note">Tu ruta es orientativa; no es una decisión definitiva ni se guarda en un servidor.</p>
      </section>
    );
  }

  function renderCareer() {
    return (
      <CareerJourney
        key={selectedCareer.id}
        career={selectedCareer}
        motionOff={motionPaused}
        saved={savedIds.includes(selectedCareer.id)}
        onSave={() => toggleSaved(selectedCareer.id)}
        onBack={() => navigate('explore')}
        onResults={() => navigate('results')}
        onToggleMotion={() => setMotionPaused((paused) => !paused)}
      />
    );
  }

  const currentView = {
    home: renderHome,
    chat: renderChat,
    explore: renderExplore,
    results: renderResults,
    route: renderRoute,
    career: renderCareer,
  }[view]();


  return (
    <MotionConfig reducedMotion={motionPaused ? 'always' : 'user'}>
    <div className={`worky-app ${motionPaused ? 'effects-paused' : ''}`}>
      {!immersiveCareer && (
      <header className="worky-header">
        <button className="worky-brand" onClick={() => navigate('home')} aria-label="Worky, inicio">
          <img src={`${ASSET}/6a65da1a872e7dc9.svg`} alt="" /><span>Worky</span>
        </button>
        <button className="worky-mobile-menu" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Abrir navegación">{mobileMenuOpen ? <X /> : <Menu />}</button>
        <nav className={mobileMenuOpen ? 'worky-nav open' : 'worky-nav'} aria-label="Navegación principal">
          {([
            ['home', 'Inicio'],
            ['chat', 'Conversar'],
            ['explore', 'Explorar'],
            ['results', 'Resultados'],
            ['route', 'Mi ruta'],
          ] as const).filter(([target]) => target !== 'results' || hasSeenResults || view === 'results').map(([target, label]) => (
            <button key={target} className={view === target ? 'active' : ''} onClick={() => target === 'chat' ? openChat() : navigate(target)}>{label}</button>
          ))}
        </nav>
        <div className="worky-header-actions">
          <button className="worky-motion-toggle" onClick={() => setMotionPaused((paused) => !paused)} aria-pressed={motionPaused}>
            {motionPaused ? 'Activar efectos' : 'Pausar efectos'}
          </button>
        </div>
      </header>
      )}
      <main className={immersiveCareer ? 'worky-main worky-main-bleed' : 'worky-main'}>
        {immersiveCareer ? <div className="worky-view-transition">{currentView}</div> : <AnimatePresence mode="wait" initial={false}>
          <motion.div key={view} className="worky-view-transition" initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.32 }}>
            {currentView}
          </motion.div>
        </AnimatePresence>}
      </main>
      {!immersiveCareer && <button className="worky-floating-chat" onClick={openChat} aria-label="Conversar con Worky"><MessageCircle size={20} /><img src={`${ASSET}/12a347f86a9c308c.still.webp`} alt="" /></button>}
      <footer className="worky-footer"><span>Worky · Orientación vocacional</span><span>Tus datos no se guardan en un servidor</span>{debug && <span className={`worky-ai-status ${aiStatus?.ollamaDisponible && aiStatus.modeloInstalado ? 'is-ready' : 'is-fallback'}`}>{aiStatusLabel}</span>}<button onClick={openChat}><MessageCircle size={14} /> Conversar</button></footer>
    </div>
    </MotionConfig>
  );
}
