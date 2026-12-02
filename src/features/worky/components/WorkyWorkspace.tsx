'use client';

import { CareerArtwork } from './CareerArtwork';
import { CareerActivity } from './CareerActivity';
import { CareerJourney } from './CareerJourney';
import { CareerNarration } from './CareerNarration';
import { WorkyDialog } from './WorkyDialog';
import {
  AnimatePresence,
  LayoutGroup,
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
  House,
  Maximize2,
  Menu,
  Minus,
  MessageCircle,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent } from 'react';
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
  getDemoRecommendations,
  getMatchingSignals,
  mapRecommendationPayload,
} from '@/features/worky/lib/recommendations';
import { getCareerActivityKind } from './careerActivities';

type View = 'home' | 'chat' | 'explore' | 'results' | 'route' | 'family' | 'career';
type CareerTab = 'day' | 'study' | 'family';

const ASSET = '/assets/worky-v6';
const SAVED_CAREERS_KEY = 'worky.saved-careers';
const RESULT_ART: Partial<Record<CarreraId, string>> = {
  C01: 'sistemas.webp',
  C02: 'datos.webp',
  C04: 'ciber-card.webp',
  C26: 'diseno.webp',
};
const FEATURED_SCENES: Partial<Record<CarreraId, string>> = {
  C01: 'sistemas-scene.webp',
  C02: 'datos-scene.webp',
  C04: 'ciber-scene.webp',
  C22: 'comunicacion.webp',
  C25: 'arquitectura.webp',
};
const INDUSTRY_POINTS = [[20, 60, 'Banda transportadora'], [49, 37, 'Sensor de inspección'], [84, 47, 'Tablero de control']] as const;
const SCENE_POINTS: Partial<Record<CarreraId, readonly (readonly [number, number, string])[]>> = {
  C01: [[16, 48, 'Diagrama de procesos'], [50, 63, 'Mesa de coordinación'], [85, 53, 'Consola de validación']],
  C02: [[16, 49, 'Archivo de datos'], [49, 40, 'Estación de análisis'], [83, 44, 'Panel de resultados']],
  C04: [[16, 35, 'Panel de alertas'], [50, 56, 'Consola de incidentes'], [79, 31, 'Mapa de red']],
  C22: [[23, 37, 'Cabina de audio'], [50, 47, 'Cámara'], [83, 48, 'Mesa de edición']],
  C25: [[20, 55, 'Plano'], [52, 53, 'Maqueta'], [83, 58, 'Muestras de materiales']],
};
const DEFAULT_POINTS = [[25, 44, ''], [50, 32, ''], [77, 58, '']] as const;
const AREA_SCENES: Record<AreaCarrera, string> = {
  Tecnología: `${ASSET}/10a24a1a492bc8dc.webp`,
  Ingeniería: `${ASSET}/6e9e3bf52ca04035.webp`,
  Salud: `${ASSET}/343db7fc7f1318e8.webp`,
  Negocios: `${ASSET}/a496c2a77907bcdd.webp`,
  'Sociales y comunicación': `${ASSET}/comunicacion.webp`,
  'Arte y diseño': `${ASSET}/e1cce228d07a4c15.webp`,
  Industria: `${ASSET}/industria.webp`,
  Servicios: `${ASSET}/a1ef46a4570dfbc7.webp`,
};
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
const AREAS = Object.keys(AREA_SCENES) as AreaCarrera[];
const HOME_AREAS = [
  { area: 'Tecnología', image: '02724a13f232bc8f.webp' },
  { area: 'Ingeniería', image: 'ffd8ec3fad98025b.webp' },
  { area: 'Salud', image: '2ada5c48e5ffef07.webp' },
  { area: 'Negocios', image: 'c4c96a3e2ee09390.webp' },
] as const;
const QUESTIONS = [
  {
    question: '¿Qué disfrutas hacer o aprender?',
    choices: ['Resolver problemas', 'Crear y diseñar', 'Ayudar a otras personas', 'Investigar cómo funcionan las cosas'],
  },
  {
    question: '¿Qué fortalezas te representan más?',
    choices: ['Pensamiento lógico', 'Creatividad', 'Trabajo en equipo', 'Curiosidad y aprendizaje'],
  },
  {
    question: '¿Qué tipo de actividades te gustaría explorar?',
    choices: ['Tecnología y datos', 'Salud y bienestar', 'Diseño y comunicación', 'Construcción e ingeniería'],
  },
  {
    question: '¿Qué te importa al elegir qué estudiar?',
    choices: ['Que me guste lo que hago', 'Conocer varias alternativas', 'La duración de los estudios', 'El costo y las opciones disponibles'],
  },
] as const;

function CareerCard({
  career,
  index,
  saved,
  expanded,
  reason,
  artwork,
  matchedSignals,
  onOpen,
  onToggleSave,
  onToggleExpand,
}: {
  career: Carrera;
  index: number;
  saved: boolean;
  expanded: boolean;
  reason?: string;
  artwork?: string;
  matchedSignals?: { label: string; value: string }[];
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
        <motion.span className="worky-shared-art" layoutId={`career-art-${career.id}`}>
          {artwork ? <img src={artwork} alt="" loading="lazy" decoding="async" /> : <CareerArtwork id={career.id} />}
        </motion.span>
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
        {matchedSignals && <div className="worky-answer-evidence">
          <b>Conexión con tu exploración</b>
          {matchedSignals.length ? <ul>{matchedSignals.map(({ label, value }) => <li key={label + value}><strong>{label}</strong> {value}</li>)}</ul> : <p>Esta demo no encontró coincidencias directas. Puedes comparar la opción por sus actividades, duración y requisitos.</p>}
        </div>}
        <button className="worky-expand-button" onClick={() => onToggleExpand(career.id)} aria-expanded={expanded}>
          {expanded ? 'Cerrar detalles' : 'Por qué explorarla'} <ChevronLeft size={14} />
        </button>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div className="worky-card-expanded" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <p>{career.temasClaveSimple[0]?.explicacion ?? career.resumenSimple}</p>
              <span>{career.cursosRelacionados.slice(0, 2).join(' · ')}</span>
              <p><b>Intereses afines:</b> {career.interesesAfines.join(' · ')}</p>
              <p><b>Requisitos:</b> {career.requisitos.join(' · ')}</p>
              <p><b>Salidas laborales:</b> {career.salidasLaborales.join(' · ')}</p>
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
  const [careerOrigin, setCareerOrigin] = useState<View>('explore');
  const [familyIds, setFamilyIds] = useState<CarreraId[]>([]);
  const [familySharedCareerIds, setFamilySharedCareerIds] = useState<CarreraId[]>([]);
  const [familySharedSignals, setFamilySharedSignals] = useState<string[]>([]);
  const [familyChoice, setFamilyChoice] = useState('');
  const [includeSignalsInShare, setIncludeSignalsInShare] = useState(false);
  const [familyShareSelection, setFamilyShareSelection] = useState<CarreraId[]>([]);
  const [dialog, setDialog] = useState<'privacy' | 'reset' | 'family-share' | null>(null);
  const [storageMessage, setStorageMessage] = useState('');
  const mainRef = useRef<HTMLElement>(null);
  const scrollByView = useRef<Partial<Record<View, number>>>({});
  const careerSceneRef = useRef<HTMLDivElement>(null);
  const [selectedArea, setSelectedArea] = useState<AreaCarrera | null>(null);
  const [selectedCareerId, setSelectedCareerId] = useState<CarreraId>(CARRERAS[0].id);
  const [careerTab, setCareerTab] = useState<CareerTab>('day');
  const [activeHotspot, setActiveHotspot] = useState(0);
  const [cameraZoom, setCameraZoom] = useState(1);
  const [mapZoom, setMapZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [savedIds, setSavedIds] = useState<CarreraId[]>([]);
  const [savedCareersLoaded, setSavedCareersLoaded] = useState(false);
  const [comparisonIds, setComparisonIds] = useState<CarreraId[]>([]);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(SAVED_CAREERS_KEY) ?? '[]');
      if (Array.isArray(stored)) {
        const validIds = CARRERAS.filter(({ id }) => stored.includes(id)).map(({ id }) => id);
        setSavedIds(validIds);
        if (stored.length !== validIds.length) {
          setStorageMessage('Algunos favoritos guardados tenían identificadores desconocidos y se omitieron.');
        }
      } else {
        setStorageMessage('Los favoritos guardados tenían un formato desconocido y se ignoraron.');
      }
    } catch {
      setStorageMessage('No se pudieron leer las carreras guardadas en este navegador.');
    } finally {
      setSavedCareersLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!savedCareersLoaded) return;
    try {
      if (savedIds.length) localStorage.setItem(SAVED_CAREERS_KEY, JSON.stringify(savedIds));
      else localStorage.removeItem(SAVED_CAREERS_KEY);
    } catch {
      setStorageMessage(savedIds.length
        ? 'No se pudieron guardar los cambios de favoritos. Seguirán disponibles en esta pestaña.'
        : 'No se pudieron borrar los favoritos guardados en este navegador.');
    }
  }, [savedCareersLoaded, savedIds]);
  const [visitedIds, setVisitedIds] = useState<CarreraId[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedQuickReplies, setSelectedQuickReplies] = useState<string[]>([]);
  const [profileId, setProfileId] = useState('');
  const [expandedCareerId, setExpandedCareerId] = useState<CarreraId | null>(null);
  const [draft, setDraft] = useState('');
  const [isNarrating, setIsNarrating] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Voz del navegador opcional; no es audio SOL.');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasSeenResults, setHasSeenResults] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const mapDetailRef = useRef<HTMLDivElement>(null);
  useEffect(() => setMounted(true), []);
  const mascotSource = (pose: string) =>
    `${ASSET}/${pose}.${!mounted || motionPaused || prefersReducedMotion ? 'still.webp' : 'gif'}`;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 45, damping: 20, mass: 0.6 });
  const parallaxY = useSpring(pointerY, { stiffness: 45, damping: 20, mass: 0.6 });

  const selectedCareer = CARRERAS.find((career) => career.id === selectedCareerId) ?? CARRERAS[0];
  const selectedAreaIndex = selectedArea ? AREAS.indexOf(selectedArea) : -1;
  const mapCamera = selectedAreaIndex < 0 ? { x: 0, y: 0, scale: mapZoom } : {
    x: [12, -12, 9, -9, 10, -10, 12, -12][selectedAreaIndex],
    y: [12, 10, 4, 0, -4, -8, -10, -12][selectedAreaIndex],
    scale: Math.max(mapZoom, 1.04),
  };
  /** Piloto: solo esta carrera usa el recorrido inmersivo de página completa. */
  const immersiveCareer = view === 'career' && selectedCareer.id === 'C28';
  const activeProfile = PERFILES.find((profile) => profile.id === profileId);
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
    () => recommendationPayload ? mapRecommendationPayload(recommendationPayload) : null,
    [recommendationPayload]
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

  function navigate(nextView: View) {
    if (nextView !== view) scrollByView.current[view] = window.scrollY;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsNarrating(false);
    setView(nextView);
    if (nextView === 'results') {
      if (!hasSeenResults) setComparisonIds(resultRecommendations.slice(0, 3).map(({ career }) => career.id));
      setHasSeenResults(true);
    }
    setMobileMenuOpen(false);
    if (nextView !== view) mainRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    window.scrollTo({ top: view === 'career' ? 0 : scrollByView.current[view] ?? 0, behavior: 'instant' });
  }, [view]);

  function openCareer(career: Carrera) {
    if (view !== 'career') setCareerOrigin(view);
    setSelectedCareerId(career.id);
    setVisitedIds((current) => current.includes(career.id) ? current : [...current, career.id]);
    setCareerTab('day');
    setActiveHotspot(0);
    setCameraZoom(1);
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

  function submitAnswer(value = draft, source: 'quick' | 'text' = 'text') {
    const answer = value.trim();
    if (!answer) return;
    setAnswers((current) => current.length < QUESTIONS.length ? [...current, answer] : current);
    if (source === 'quick') setSelectedQuickReplies((current) => [...current, answer]);
    setHasSeenResults(false);
    setDraft('');
  }

  function handleAnswerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitAnswer();
  }

  function startChat() {
    navigate('chat');
  }

  function clearLocalProgress() {
    try {
      localStorage.removeItem(SAVED_CAREERS_KEY);
      setStorageMessage('');
    } catch {
      setStorageMessage('No se pudieron borrar los favoritos guardados. Las respuestas de esta pestaña sí se borrarán.');
    }
    setAnswers([]);
    setSelectedQuickReplies([]);
    setDraft('');
    setProfileId('');
    setComparisonIds([]);
    setExpandedCareerId(null);
    setHasSeenResults(false);
    setSavedIds([]);
    setVisitedIds([]);
    setSelectedArea(null);
    setSearch('');
    setTypeFilter('');
    setFamilyIds([]);
    setFamilySharedCareerIds([]);
    setFamilySharedSignals([]);
    setFamilyChoice('');
    setFamilyShareSelection([]);
    setIncludeSignalsInShare(false);
    setDialog(null);
    navigate('chat');
  }

  function openFamilyShareDialog() {
    setFamilyShareSelection([]);
    setIncludeSignalsInShare(false);
    setDialog('family-share');
  }

  function toggleFamilyShareCareer(id: CarreraId) {
    setFamilyShareSelection((current) => current.includes(id)
      ? current.filter((careerId) => careerId !== id)
      : current.length < 3 ? [...current, id] : current);
  }

  function shareWithFamily() {
    setFamilySharedCareerIds(familyShareSelection);
    setFamilySharedSignals(includeSignalsInShare ? [...new Set(selectedQuickReplies)] : []);
    setFamilyIds([]);
    setFamilyChoice('');
    setIncludeSignalsInShare(false);
    setDialog(null);
    navigate('family');
  }

  function toggleNarration() {
    if (!('speechSynthesis' in window)) {
      setVoiceStatus('Este navegador no dispone de voz. Puedes leer el contenido de la carrera.');
      return;
    }
    if (isNarrating) {
      window.speechSynthesis.cancel();
      setIsNarrating(false);
      setVoiceStatus('Narración detenida.');
      return;
    }
    const text = `${selectedCareer.nombre}. ${selectedCareer.guionDiaSol}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-PE';
    utterance.onend = () => setIsNarrating(false);
    utterance.onerror = () => {
      setIsNarrating(false);
      setVoiceStatus('No se pudo reproducir la voz local.');
    };
    window.speechSynthesis.speak(utterance);
    setIsNarrating(true);
    setVoiceStatus('Lectura del navegador; no es narración SOL.');
  }

  function renderHome() {
    return (
      <>
        <section className="worky-hero" onPointerMove={handleHeroPointerMove} onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}>
          <motion.div className="worky-hero-backdrop" style={{ x: parallaxX, y: parallaxY }} />
          <div className="worky-mobile-hero-art" aria-hidden="true">
            <img className="worky-mobile-hero-mascot" src={mascotSource('12a347f86a9c308c')} alt="" />
            <img className="worky-mobile-hero-island" src={AREA_ISLANDS.Salud} alt="" />
            <img className="worky-mobile-hero-island" src={AREA_ISLANDS.Ingeniería} alt="" />
            <img className="worky-mobile-hero-island" src={AREA_ISLANDS.Negocios} alt="" />
          </div>
          <svg className="worky-hero-path" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
            <motion.path d="M25 350 C160 320 155 180 295 195 S455 410 565 350 S700 130 810 180 S920 290 1000 250" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, ease: 'easeInOut', delay: 0.35 }} />
          </svg>
          <motion.div className="worky-hero-copy" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: .12, delayChildren: .12 } } }}>
            <motion.span className="worky-eyebrow" variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}><Sparkles size={14} /> Descubre tu próximo capítulo</motion.span>
            <motion.h1 className="worky-text-mask" variants={{ hidden: { opacity: 0, y: 34 }, visible: { opacity: 1, y: 0, transition: { duration: .72, ease: [0.22, 1, 0.36, 1] } } }}>Tu futuro no tiene <span>un solo camino.</span></motion.h1>
            <motion.p variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }}>Más que un chatbot, tu compañero de viaje hacia el futuro. Descubre lo que te mueve y explora profesiones antes de elegir.</motion.p>
            <motion.div className="worky-actions" variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}>
              <button className="worky-button worky-button-primary" onClick={startChat}>
                Comenzar mi exploración <ArrowRight size={17} />
              </button>
              <button className="worky-button worky-button-glass" aria-expanded={showHowItWorks} onClick={() => setShowHowItWorks((open) => !open)}>
                <span className="worky-play-icon">▶</span> Ver cómo funciona
              </button>
            </motion.div>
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
        <section className="worky-section worky-mentor-path worky-entry-panel" aria-labelledby="worky-path-title">
          <div>
            <span className="worky-eyebrow">Un recorrido a tu ritmo</span>
            <h2 id="worky-path-title">¿Cómo quieres entrar a Worky?</h2>
            <p>Explora sin cuenta. La conversación del estudiante permanece privada y compartir opciones siempre es voluntario.</p>
          </div>
          <div className="worky-access-grid">
            <button onClick={() => navigate('chat')}>
              <Compass aria-hidden="true" />
              <strong>Soy estudiante</strong>
              <span>Descubre tus intereses y prueba profesiones.</span>
              <b>Empezar mi recorrido <ArrowRight size={15} /></b>
            </button>
            <button onClick={() => navigate('family')}>
              <Heart aria-hidden="true" />
              <strong>Soy familiar</strong>
              <span>Exploren carreras y conversen sin ver respuestas privadas.</span>
              <b>Acompañar la exploración <ArrowRight size={15} /></b>
            </button>
          </div>
        </section>
        <section className="worky-section worky-mentor-path worky-practice-panel" aria-labelledby="worky-practice-title">
          <div>
            <span className="worky-eyebrow">Aprender haciendo</span>
            <h2 id="worky-practice-title">Descubre qué te gusta haciendo</h2>
            <p>Prueba una actividad breve, compara opciones del catálogo y conversa sobre los siguientes pasos.</p>
          </div>
          <div className="worky-actions">
            <button className="worky-button worky-button-primary" onClick={startChat}>Descubrir mis tres rutas <ArrowRight size={16} /></button>
            <button className="worky-button worky-button-glass" onClick={() => { const career = CARRERAS.find(({ area }) => area === 'Tecnología'); if (career) openCareer(career); }}>Ver una profesión en acción</button>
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
                <img src={`${ASSET}/${image}`} alt="" loading="lazy" decoding="async" /><span>{area}</span><ArrowRight size={16} />
              </button>
            ))}
          </div>
        </section>
        <section className="worky-section worky-privacy-panel">
          <h2>Explora sin crear una cuenta</h2>
          <p>En esta demostración, tus respuestas se mantienen en esta pestaña y no se envían al backend. Solo guardamos en este navegador los identificadores de las carreras favoritas.</p>
          <p>La selección de modo estudiante o familiar no verifica identidad ni da acceso a respuestas privadas. Comparte con tu familia solo la información que elijas.</p>
          <p>Los perfiles de muestra son ficticios. Evita escribir nombres completos, DNI, teléfonos o direcciones.</p>
          <button className="worky-button worky-button-primary" onClick={startChat}>Comenzar mi exploración <ArrowRight size={17} /></button>
        </section>
      </>
    );
  }

  function renderChat() {
    const completed = answers.length >= QUESTIONS.length;
    const questionIndex = Math.min(answers.length, QUESTIONS.length - 1);
    const currentQuestion = QUESTIONS[questionIndex];
    const isWriting = Boolean(draft.trim());
    const questionPose = completed ? '3dc51654daaf25e3'
      : isWriting ? '9d35591919f5b771'
      : questionIndex === 0 ? '12a347f86a9c308c' : '4b828211f3fd86df';
    const companionPose = answers.length ? '2dfc0e02a7c4309f' : 'fcfffe12ea49c46f';
    return (
      <section className="worky-chat-page">
        <div className="worky-page-heading">
          <div><span className="worky-eyebrow">01 / Descubrimiento</span><h1>Conversemos un poco</h1></div>
          <button className="worky-button worky-button-glass" onClick={() => setDialog('reset')}>Borrar recorrido</button>
        </div>
        <div className="worky-privacy-banner" role="note">
          Tus respuestas permanecen en esta pestaña; no se envían ni se guardan en el navegador. Solo se guardan los identificadores de tus carreras favoritas. Evita compartir datos personales.
        </div>
        <details className="worky-profile-loader">
          <summary>Modo jurado · usar uno de los {PERFILES.length} perfiles ficticios</summary>
          <div className="worky-profile-loader-content">
            <label htmlFor="demo-profile">Perfil de muestra</label>
            <select id="demo-profile" value={profileId} onChange={(event) => { setProfileId(event.target.value); setHasSeenResults(false); }}>
              <option value="">Sin perfil seleccionado</option>
              {PERFILES.map((profile) => <option key={profile.id} value={profile.id}>{profile.id} · {profile.edad} años · {profile.ciudad}</option>)}
            </select>
            {activeProfile && (
              <div className="worky-profile-preview">
                <p><b>{activeProfile.id} · {activeProfile.edad} años · {activeProfile.grado}</b>{activeProfile.ciudad} · Presupuesto de referencia: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')}/mes</p>
                <p><b>Intereses:</b> {activeProfile.intereses.join(' · ')}</p>
                <p><b>Fortalezas:</b> {activeProfile.fortalezas.join(' · ')}</p>
                <p><b>Preocupación:</b> {activeProfile.preocupacion}</p>
                <button className="worky-button worky-button-primary" onClick={() => navigate('results')}>Explorar opciones de muestra <ArrowRight size={15} /></button>
              </div>
            )}
          </div>
        </details>
        <div className="worky-chat-progress">
          <span>{answers.length >= QUESTIONS.length ? 'Conversación completa' : `Pregunta ${answers.length + 1} de ${QUESTIONS.length}`}</span>
          <div role="progressbar" aria-label="Avance de la conversación" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={answers.length}><i style={{ width: `${(answers.length / QUESTIONS.length) * 100}%` }} /></div>
        </div>
        <div className="worky-chat-layout">
          <div className="worky-chat-panel">
            <div className="worky-chat-history">
              {answers.map((answer, index) => (
                <div className="worky-chat-turn" key={`${answer}-${index}`}>
                  <p>{QUESTIONS[index].question}</p><span>{answer}</span>
                </div>
              ))}
            </div>
            <motion.div
              key={answers.length}
              className="worky-chat-message"
              initial={motionPaused || prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              aria-live="polite"
            >
              <motion.img layoutId={completed && !motionPaused && !prefersReducedMotion ? 'worky-guide' : undefined} src={mascotSource(questionPose)} alt="" />
              <div>
                <strong>Worky</strong>
                <p>{completed ? '¡Terminamos! Ya puedes explorar las rutas sugeridas.' : currentQuestion.question}</p>
              </div>
            </motion.div>
            {completed ? (
              <div className="worky-actions">
                <button className="worky-button worky-button-primary" onClick={() => navigate('results')}>Ver mis rutas <ArrowRight size={16} /></button>
              </div>
            ) : <>
            <div className="worky-quick-replies">
              {currentQuestion.choices.map((choice) => (
                <button key={choice} onClick={() => submitAnswer(choice, 'quick')}>{choice}<ArrowRight size={14} /></button>
              ))}
            </div>
            <form className="worky-chat-input" onSubmit={handleAnswerSubmit}>
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escribe tu respuesta aquí…" aria-label="Tu respuesta" aria-describedby="worky-chat-privacy" maxLength={140} />
              <button type="submit" aria-label="Enviar respuesta" disabled={!isWriting}><Send size={18} /></button>
            </form>
            </>}
            <p className="worky-note" id="worky-chat-privacy">Usamos tus respuestas para buscar coincidencias en el catálogo. En esta demo se quedan en la pestaña y puedes borrarlas con «Reiniciar». Solo se guardan en el navegador los identificadores de tus carreras favoritas. Evita escribir tu nombre, DNI, teléfono o dirección.</p>
          </div>
          <aside className="worky-chat-aside">
            <img src={mascotSource(companionPose)} alt="Worky, tu asistente de orientación" />
            <span className="worky-eyebrow">{activeProfile ? `Perfil ficticio ${activeProfile.id}` : 'Tu perfil en construcción'}</span>
            <h3>{activeProfile ? `${activeProfile.edad} años · ${activeProfile.ciudad}` : 'Vamos paso a paso'}</h3>
            <p>{activeProfile ? activeProfile.preocupacion : 'Descubriremos intereses, fortalezas y opciones que quieras explorar.'}</p>
            <div className="worky-profile-chips">
              {(activeProfile?.intereses ?? (answers.length ? answers : ['Intereses por descubrir', 'Fortalezas por descubrir'])).slice(0, 3).map((answer) => <span key={answer}>{answer}</span>)}
            </div>
            {activeProfile && <p className="worky-profile-budget">Presupuesto: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')} / mes</p>}
          </aside>
        </div>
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
                <motion.path d="M100 118 C190 32 275 72 330 136 S435 236 520 176 S658 56 748 112 S918 202 835 286 S650 292 625 374 S490 530 395 445 S230 322 145 390" initial={{ pathLength: 0 }} animate={{ pathLength: selectedAreaIndex < 0 ? 1 : (selectedAreaIndex + 1) / AREAS.length }} transition={{ duration: motionPaused || prefersReducedMotion ? 0 : .6, ease: 'easeInOut' }} />
              </svg>
              <div className="worky-map-zoom">
                <button aria-label="Acercar mapa" onClick={() => setMapZoom((zoom) => Math.min(1.2, Number((zoom + 0.05).toFixed(2))))}><Plus size={15} /></button>
                <button aria-label="Alejar mapa" onClick={() => setMapZoom((zoom) => Math.max(0.9, Number((zoom - 0.05).toFixed(2))))}><Minus size={15} /></button>
                <button aria-label="Restablecer mapa" onClick={() => { setSelectedArea(null); setMapZoom(1); }}><Maximize2 size={14} /></button>
              </div>
              <motion.div className="worky-area-map" animate={mapCamera} transition={{ type: 'spring', stiffness: 105, damping: 22, mass: .85 }}>
              {AREAS.map((area, index) => (
                <motion.button key={area} className={`worky-area-tile worky-island-${index + 1} ${selectedArea === area ? 'selected' : ''}`} aria-label={`Explorar la isla de ${area}`} aria-pressed={selectedArea === area} whileHover={{ y: -7, scale: 1.045 }} whileTap={{ scale: 0.97 }} onClick={() => {
                  setSelectedArea(selectedArea === area ? null : area);
                  if (selectedArea !== area) requestAnimationFrame(() => mapDetailRef.current?.focus({ preventScroll: true }));
                }}>
                  <span className="worky-island-glow" />
                  <img src={AREA_ISLANDS[area]} alt="" />
                  <span className="worky-island-copy"><span className="worky-area-symbol">{AREA_ICONS[area]}</span><b>{area}</b><small>{CARRERAS.filter((career) => career.area === area).length} carreras</small></span>
                  <span className="worky-island-number">{String(index + 1).padStart(2, '0')}</span>
                </motion.button>
              ))}
              </motion.div>
            </div>
          </div>
          <aside className={`worky-map-detail ${selectedArea ? 'is-open' : ''}`} ref={mapDetailRef} tabIndex={-1} aria-label="Carreras del mapa">
              <button className="worky-sheet-close" onClick={() => setSelectedArea(null)} aria-label="Cerrar panel de carreras"><X size={18} /></button>
              {selectedArea && <img className="worky-map-detail-art" src={AREA_ISLANDS[selectedArea]} alt="" />}
              <div><span className="worky-eyebrow">Carreras disponibles · {filteredCareers.length}</span><h2>{selectedArea ?? 'Todas las áreas'}</h2></div>
              <div className="worky-map-careers">
                {filteredCareers.map((career) => (
                  <button key={career.id} onClick={() => openCareer(career)}><span>{career.nombre}<small>{career.tipo} · {career.duracionAnios} años</small></span><ArrowRight size={16} /></button>
                ))}
                {filteredCareers.length === 0 && <p>No encontramos carreras con esos filtros.</p>}
              </div>
          </aside>
        </div>
      </section>
    );
  }

  function renderResults() {
    const compared = resultRecommendations.filter(({ career }) => comparisonIds.includes(career.id));
    const evidence = [
      ...answers.map((value, index) => ({ label: ['Interés', 'Fortaleza', 'Área preferida', 'Prioridad'][index], value })),
      ...(activeProfile?.intereses ?? []).map((value) => ({ label: 'Interés del perfil ficticio', value })),
      ...(activeProfile?.fortalezas ?? []).map((value) => ({ label: 'Fortaleza del perfil ficticio', value })),
    ];
    return (
      <section className="worky-results-page">
        <div className="worky-results-heading">
          <div><span className="worky-eyebrow"><Sparkles size={14} /> Resultados de tu conversación</span><h1>Tus rutas <span>sugeridas</span></h1><p>Opciones para explorar a tu ritmo. {recommendationPayload ? 'Recomendaciones recibidas con el contrato del agente.' : 'Esta vista muestra ejemplos del catálogo; aún no hay motor de recomendaciones conectado.'}</p></div>
          <img className="worky-results-guide-mascot" src={mascotSource('3dc51654daaf25e3')} alt="Worky presenta tus rutas" />
          <img src={answers.length >= QUESTIONS.length ? mascotSource('3dc51654daaf25e3') : `${ASSET}/523d82d431270564.webp`} alt="" />
        </div>
        {recommendationPayload
          ? backendRecommendations?.ok
            ? <div className="worky-backend-notice">Recomendaciones recibidas del servicio de orientación.</div>
            : backendRecommendations && <div className="worky-error-notice" role="alert">{backendRecommendations.error}</div>
          : <div className="worky-demo-notice">Sugerencias de muestra · No son recomendaciones personalizadas. Los datos de carreras provienen del catálogo del proyecto.</div>}
        <div className="worky-mentor-path worky-results-guide">
          <div><h2>Elige qué quieres explorar primero</h2><p>Revisa las razones de cada ruta y compara duración, requisitos y salidas laborales.</p></div>
          <div className="worky-actions">
            {compared.length > 0 && <a className="worky-button worky-button-primary" href="#worky-compare-title">Ver comparación</a>}
            <button className="worky-button worky-button-glass" onClick={openFamilyShareDialog}>Revisar con mi familia</button>
          </div>
        </div>
        {activeProfile && <div className="worky-profile-summary"><b>Perfil ficticio {activeProfile.id}</b><span>{activeProfile.edad} años · {activeProfile.ciudad}</span><span>Intereses: {activeProfile.intereses.join(' · ')}</span><span>Fortalezas: {activeProfile.fortalezas.join(' · ')}</span><span>Presupuesto indicado: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')}/mes</span></div>}
        {backendRecommendations?.ok
          ? <div className="worky-backend-summary"><p>{recommendationPayload?.resumenHallazgos}</p><p><b>Para conversar en familia:</b> {recommendationPayload?.invitacionFamilia}</p></div>
          : !recommendationPayload && <p className="worky-results-explanation">Estas razones muestran coincidencias de palabras entre tus respuestas o el perfil ficticio y los intereses del catálogo. No son un puntaje ni una recomendación generada por el agente.</p>}
        <div className="worky-career-grid worky-results-grid">
          {resultRecommendations.map(({ career, reason }, index) => {
            const selected = comparisonIds.includes(career.id);
            const artwork = RESULT_ART[career.id];
            return (
            <div className="worky-compare-option" key={career.id}>
            <CareerCard
              career={career}
              index={index}
              artwork={artwork ? `${ASSET}/tarjetas/${artwork}` : undefined}
              saved={savedIds.includes(career.id)}
              expanded={expandedCareerId === career.id}
              reason={reason}
              matchedSignals={!recommendationPayload ? evidence.filter(({ value }) => getMatchingSignals([value], career.interesesAfines).length > 0).slice(0, 4) : undefined}
              onOpen={openCareer}
              onToggleSave={toggleSaved}
              onToggleExpand={(id) => setExpandedCareerId((current) => current === id ? null : id)}
            />
            <button
              className="worky-button worky-button-glass"
              aria-pressed={selected}
              aria-label={`Comparar ${career.nombre}`}
              disabled={!selected && compared.length >= 3}
              onClick={() => setComparisonIds(compared.map(({ career: item }) => item.id).filter((id) => id !== career.id).concat(selected ? [] : [career.id]))}
            >
              {selected ? '✓ En comparación' : 'Comparar'}
            </button>
            </div>
            );
          })}
        </div>
        {compared.length > 0 && (
          <section className="worky-comparison" aria-labelledby="worky-compare-title">
            <h2 id="worky-compare-title">Comparar rutas</h2>
            {compared.length < 2 ? <p>Elige otra carrera para comparar sus datos.</p> : (
              <div className="worky-compare-table" tabIndex={0} role="region" aria-label="Comparación de carreras">
                <table>
                  <thead><tr><th scope="col">Datos de estudio</th>{compared.map(({ career }) => <th scope="col" key={career.id}>{career.nombre}</th>)}</tr></thead>
                  <tbody>
                    <tr><th scope="row">Formación</th>{compared.map(({ career }) => <td key={career.id}>{career.tipo}</td>)}</tr>
                    <tr><th scope="row">Duración</th>{compared.map(({ career }) => <td key={career.id}>{career.duracionAnios} años</td>)}</tr>
                    <tr><th scope="row">Pensión de referencia</th>{compared.map(({ career }) => <td key={career.id}>{formatPensionRange(career)}</td>)}</tr>
                    <tr><th scope="row">Requisitos</th>{compared.map(({ career }) => <td key={career.id}>{career.requisitos.join(' · ')}</td>)}</tr>
                    <tr><th scope="row">Salidas laborales</th>{compared.map(({ career }) => <td key={career.id}>{career.salidasLaborales.join(' · ')}</td>)}</tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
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
        <button className="worky-button worky-button-glass" onClick={() => navigate('family')}>Abrir modo familiar</button>
        <div className="worky-journey-timeline">
          <svg viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true"><motion.path d="M20 25 H980" initial={motionPaused || prefersReducedMotion ? false : { pathLength: 0 }} animate={{ pathLength: journeySteps.filter(([, complete]) => complete).length / journeySteps.length }} transition={{ duration: motionPaused || prefersReducedMotion ? 0 : .55 }} /></svg>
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
    if (immersiveCareer) {
      return (
        <CareerJourney
          career={selectedCareer}
          motionOff={motionPaused || Boolean(prefersReducedMotion)}
          saved={savedIds.includes(selectedCareer.id)}
          onSave={() => toggleSaved(selectedCareer.id)}
          onBack={() => navigate('explore')}
          onResults={() => navigate('results')}
        />
      );
    }
    const featuredScene = FEATURED_SCENES[selectedCareer.id];
    const scene = featuredScene ? `${ASSET}/${featuredScene}` : AREA_SCENES[selectedCareer.area];
    const cover = RESULT_ART[selectedCareer.id];
    const scenePoints = SCENE_POINTS[selectedCareer.id] ?? (selectedCareer.area === 'Industria' ? INDUSTRY_POINTS : undefined);
    const points = scenePoints ?? DEFAULT_POINTS;
    const [targetX, targetY, targetLabel] = points[activeHotspot] ?? points[0];
    const focusX = (50 - targetX) * (cameraZoom - 1);
    const focusY = (50 - targetY) * (cameraZoom - 1);
    const activityKind = getCareerActivityKind(selectedCareer.area, selectedCareer.id);
    const activeDay = selectedCareer.unDiaEnLaVida[activeHotspot] ?? selectedCareer.resumenSimple;
    return (
      <section className="worky-career-detail">
        <button className="worky-back-button" onClick={() => navigate(careerOrigin)}><ChevronLeft size={17} /> {careerOrigin === 'results' ? 'Volver a resultados' : careerOrigin === 'route' ? 'Volver a mi ruta' : careerOrigin === 'home' ? 'Volver al inicio' : 'Volver al mapa'}</button>
        <div className="worky-career-detail-heading">
          <div><span className="worky-eyebrow"><Compass size={14} /> Explora esta carrera</span><h1>{selectedCareer.nombre}</h1><p>{selectedCareer.resumenSimple}</p><button className={`worky-button ${savedIds.includes(selectedCareer.id) ? 'worky-button-saved' : 'worky-button-glass'}`} onClick={() => toggleSaved(selectedCareer.id)}><Heart size={16} fill={savedIds.includes(selectedCareer.id) ? 'currentColor' : 'none'} />{savedIds.includes(selectedCareer.id) ? 'Guardada en mi ruta' : 'Guardar carrera'}</button></div>
          <div className="worky-shared-art worky-shared-art--detail">
            {cover ? <img className="worky-detail-cover" src={`${ASSET}/tarjetas/${cover}`} alt="" /> : <CareerArtwork id={selectedCareer.id} variant="detail" />}
          </div>
        </div>
        <div className="worky-career-detail-layout">
          <div className="worky-career-scene" ref={careerSceneRef}>
            <div className="worky-camera-toolbar">
              <span>RECORRIDO INTERACTIVO</span>
              <button onClick={() => setCameraZoom((zoom) => Math.max(1, Number((zoom - 0.1).toFixed(1))))} aria-label="Alejar escenario" disabled={cameraZoom <= 1}><Minus size={15} /></button>
              <button onClick={() => setCameraZoom(1)} aria-label="Restablecer zoom">{Math.round(cameraZoom * 100)}%</button>
              <button onClick={() => setCameraZoom((zoom) => Math.min(1.5, Number((zoom + 0.1).toFixed(1))))} aria-label="Acercar escenario" disabled={cameraZoom >= 1.5}><Plus size={15} /></button>
            </div>
            <div className={`worky-career-canvas ${scenePoints ? 'worky-career-canvas--anchored' : ''}`}
              style={selectedCareer.id === 'C01' || selectedCareer.id === 'C02' ? { aspectRatio: '3 / 2' } : undefined}>
              <motion.div className="worky-scene-camera"
                animate={{ scale: cameraZoom, x: `${focusX}%`, y: `${focusY}%` }}
                transition={{ type: 'spring', stiffness: 105, damping: 22 }}>
              <img src={scene} alt={`Ilustración conceptual de ${selectedCareer.nombre}`} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><motion.path d={points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')} vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .55 }} /></svg>
              {points.map(([x, y, label], point) => (
                <button
                  key={point}
                  className={`worky-career-hotspot ${activeHotspot === point ? 'active' : ''}`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  onClick={() => { setActiveHotspot(point); setCareerTab('day'); setCameraZoom(1.15); }}
                  aria-label={`Punto interactivo ${point + 1}`}
                  title={label || undefined}
                  aria-pressed={activeHotspot === point}
                >
                  {point + 1}
                </button>
              ))}
              </motion.div>
              {cover && careerOrigin === 'results' && !motionPaused && !prefersReducedMotion && (
                <motion.img className="worky-scene-cover-transition" layoutId={`career-art-${selectedCareer.id}`}
                  src={`${ASSET}/tarjetas/${cover}`} alt="" aria-hidden="true"
                  initial={{ opacity: 1 }} animate={{ opacity: 0 }}
                  transition={{ opacity: { delay: .22, duration: .42 } }} />
              )}
            </div>
            <div className="worky-scene-caption"><b>{selectedCareer.nombre}</b><span>Escenario ilustrativo del área {selectedCareer.area}; no representa un centro de estudios real.</span></div>
          </div>
          <article className="worky-career-info">
            <div className="worky-tabs">
              <button className={careerTab === 'day' ? 'active' : ''} onClick={() => setCareerTab('day')}>Un día típico</button>
              <button className={careerTab === 'study' ? 'active' : ''} onClick={() => setCareerTab('study')}>Qué aprenderás</button>
              <button className={careerTab === 'family' ? 'active' : ''} onClick={() => setCareerTab('family')}>Información</button>
            </div>
            {careerTab === 'day' && targetLabel && <p className="worky-scene-object" aria-live="polite">En el escenario · {targetLabel}</p>}
            {careerTab === 'day' && <><span className="worky-eyebrow">Ejemplo ilustrativo · Punto {activeHotspot + 1}</span><h2>Un día en {selectedCareer.nombre}</h2><AnimatePresence mode="wait"><motion.div key={activeHotspot} className="worky-detail-list" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}><div><span>{activeHotspot + 1}</span><p>{activeDay}</p></div></motion.div></AnimatePresence><div className="worky-day-points">{selectedCareer.unDiaEnLaVida.map((item, index) => <button key={item} className={activeHotspot === index ? 'active' : ''} onClick={() => { setActiveHotspot(index); setCameraZoom(1.15); }}>Punto {index + 1}<span>{item}</span></button>)}</div></>}
            {careerTab === 'study' && <><span className="worky-eyebrow">Cursos relacionados</span><h2>Lo que podrías aprender</h2><div className="worky-study-tags">{selectedCareer.cursosRelacionados.map((course) => <span key={course}>{course}</span>)}</div><h3>Temas clave</h3><div className="worky-detail-list">{selectedCareer.temasClaveSimple.map((item) => <div key={item.titulo}><span><Sparkles size={14} /></span><p><b>{item.titulo}</b>{item.explicacion}</p></div>)}</div></>}
            {careerTab === 'family' && <><span className="worky-eyebrow">Información para conversar en familia</span><h2>Datos de la carrera</h2><div className="worky-fact-list"><p><b>Formación</b>{selectedCareer.tipo}</p><p><b>Duración</b>{selectedCareer.duracionAnios} años</p><p><b>Pensión mensual referencial</b>{formatPensionRange(selectedCareer)}</p><p><b>Requisitos</b>{selectedCareer.requisitos.join(' · ')}</p><p><b>Salidas laborales</b>{selectedCareer.salidasLaborales.join(' · ')}</p></div></>}
            <div className="worky-voice-player">
              <CareerNarration key={selectedCareer.id} transcript={selectedCareer.guionDiaSol}>
                <button className="worky-button worky-button-glass" onClick={toggleNarration}>{isNarrating ? 'Detener narración' : 'Escuchar descripción'} <span aria-hidden="true">{isNarrating ? '■' : '▶'}</span></button>
                <p role="status">{voiceStatus}</p>
              </CareerNarration>
            </div>
            {activityKind && (
              <CareerActivity
                key={selectedCareer.id}
                kind={activityKind}
                onReturnToScene={() => careerSceneRef.current?.scrollIntoView({
                  behavior: prefersReducedMotion ? 'instant' : 'smooth',
                  block: 'center',
                })}
              />
            )}
            <div className="worky-detail-actions">{hasSeenResults && <button className="worky-button worky-button-primary" onClick={() => navigate('results')}>Volver a mis opciones <ArrowRight size={16} /></button>}<button className="worky-button worky-button-glass" onClick={() => navigate('route')}>Ver mi ruta</button></div>
          </article>
        </div>
      </section>
    );
  }

  function renderFamily() {
    const selectedIds = [...new Set([...familySharedCareerIds, ...familyIds])];
    const options = CARRERAS.filter(({ id }) => selectedIds.includes(id));
    return (
      <section className="worky-route-page worky-family-page">
        <header className="worky-family-hero">
          <div className="worky-family-hero-copy">
            <span className="worky-eyebrow"><Heart size={14} /> Un espacio para acompañar</span>
            <h1>Exploren el futuro <span>en equipo.</span></h1>
            <p>Comparen opciones reales del catálogo y conviertan las dudas en preguntas para investigar juntos.</p>
            <div className="worky-family-hero-tags">
              <span><Check size={14} /> Hasta 3 opciones para comparar</span>
              <span><Check size={14} /> Datos académicos claros</span>
            </div>
          </div>
          <aside className="worky-family-privacy-card">
            <span className="worky-family-privacy-icon"><ShieldCheck size={22} /></span>
            <div>
              <b>La confianza va primero</b>
              <p>El modo familiar no abre el chat. El estudiante decide si comparte carreras o sus elecciones rápidas.</p>
            </div>
            <span className="worky-family-private-label">Privacidad del estudiante protegida</span>
          </aside>
        </header>
        {familySharedSignals.length > 0 && (
          <section className="worky-family-shared" aria-labelledby="worky-shared-signals-title">
            <div>
              <span className="worky-eyebrow">Compartido voluntariamente</span>
              <h2 id="worky-shared-signals-title">Intereses y fortalezas elegidos por el estudiante</h2>
              <ul>{familySharedSignals.map((signal) => <li key={signal}>{signal}</li>)}</ul>
            </div>
            <button className="worky-button worky-button-glass" onClick={() => setFamilySharedSignals([])}>Retirar este resumen</button>
          </section>
        )}
        <form className="worky-family-picker" onSubmit={(event) => {
          event.preventDefault();
          const career = CARRERAS.find(({ id }) => id === familyChoice);
          if (!career || selectedIds.length >= 3 || selectedIds.includes(career.id)) return;
          setFamilyIds((current) => [...current, career.id]);
          setFamilyChoice('');
        }}>
          <div className="worky-family-picker-heading">
            <span className="worky-eyebrow">01 / Comparar opciones</span>
            <h2>¿Qué carrera quieren explorar?</h2>
            <p>Elige hasta tres para revisar duración, costo referencial, requisitos y cursos relacionados.</p>
          </div>
          <div className="worky-family-picker-controls">
            <label htmlFor="worky-family-career">Carrera del catálogo</label>
            <div className="worky-family-picker-row">
              <select id="worky-family-career" value={familyChoice} onChange={(event) => setFamilyChoice(event.target.value)}>
                <option value="">Selecciona una carrera</option>
                {CARRERAS.filter(({ id }) => !selectedIds.includes(id)).map((career) => <option value={career.id} key={career.id}>{career.nombre}</option>)}
              </select>
              <button className="worky-button worky-button-primary" disabled={!familyChoice || selectedIds.length >= 3}>
                <Plus size={16} /> Agregar a la comparación
              </button>
            </div>
            <div className="worky-family-count" role="status">
              <span>{options.length} de 3 opciones</span>
              <div role="progressbar" aria-label="Opciones de carrera elegidas" aria-valuemin={0} aria-valuemax={3} aria-valuenow={options.length}>
                <i style={{ width: `${(options.length / 3) * 100}%` }} />
              </div>
            </div>
          </div>
        </form>
        <section className="worky-family-options" aria-labelledby="worky-family-options-title">
          <div className="worky-family-section-heading">
            <div>
              <span className="worky-eyebrow">02 / Sus opciones</span>
              <h2 id="worky-family-options-title">Carreras para conversar</h2>
            </div>
            <span>{options.length} seleccionada{options.length === 1 ? '' : 's'}</span>
          </div>
          <div className="worky-family-grid">
            <AnimatePresence initial={false}>
            {options.map((career) => <motion.article className="worky-route-card worky-family-card" key={career.id} layout={!motionPaused && !prefersReducedMotion} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionPaused || prefersReducedMotion ? 0 : .18 }}>
              <div className="worky-family-card-heading">
                <CareerArtwork id={career.id} />
                <div>
                  <span className="worky-eyebrow">{career.area}</span>
                  <span className={`worky-family-source ${familySharedCareerIds.includes(career.id) ? 'is-shared' : ''}`}>
                    {familySharedCareerIds.includes(career.id) ? 'Compartida por el estudiante' : 'Añadida para comparar'}
                  </span>
                </div>
              </div>
              <h3>{career.nombre}</h3>
              <p>{career.resumenSimple}</p>
              <div className="worky-family-key-facts">
                <div><span>Formación</span><b>{career.tipo}</b></div>
                <div><span>Duración</span><b>{career.duracionAnios} años</b></div>
                <div className="worky-family-cost"><span>Pensión mensual referencial</span><b>{formatPensionRange(career)}</b></div>
              </div>
              <div className="worky-family-detail-grid">
                <div><b>Cursos relacionados</b><span>{career.cursosRelacionados.join(' · ')}</span></div>
                <div><b>Requisitos</b><span>{career.requisitos.join(' · ')}</span></div>
                <div><b>Salidas laborales</b><span>{career.salidasLaborales.join(' · ')}</span></div>
              </div>
              <button className="worky-button worky-button-glass" aria-label={`Quitar ${career.nombre} de esta comparación`} onClick={() => {
                setFamilyIds((current) => current.filter((id) => id !== career.id));
                setFamilySharedCareerIds((current) => current.filter((id) => id !== career.id));
              }}>Quitar de la comparación</button>
            </motion.article>)}
            </AnimatePresence>
          {options.length === 0 && (
            <div className="worky-family-empty" role="status">
              <span><Compass size={22} /></span>
              <div><h3>Empiecen por una pregunta</h3><p>Aquí aparecerán las carreras elegidas para comparar. También pueden explorar el catálogo sin acceder al chat privado del estudiante.</p></div>
              <span className="worky-family-empty-count">0 / 3</span>
            </div>
          )}
          </div>
        </section>
        {(familySharedCareerIds.length > 0 || familySharedSignals.length > 0) && (
          <button className="worky-button worky-button-glass" onClick={() => {
            setFamilySharedCareerIds([]);
            setFamilySharedSignals([]);
          }}>Retirar toda la información compartida</button>
        )}
        <section className="worky-family-conversation" aria-labelledby="worky-family-conversation-title">
          <div className="worky-family-conversation-intro">
            <span className="worky-eyebrow">03 / Acompañar la decisión</span>
            <h2 id="worky-family-conversation-title">Buenas preguntas abren caminos.</h2>
            <p>La meta no es elegir por el estudiante, sino ayudarle a explorar con curiosidad y datos confiables.</p>
            <p className="worky-family-source-note">Los costos y requisitos son referenciales. Confirmen la información vigente directamente con cada institución.</p>
          </div>
          <ol className="worky-family-questions">
            <li><span>01</span><p>¿Qué actividad de esta carrera te gustaría probar o conocer?</p></li>
            <li><span>02</span><p>¿Qué cursos o habilidades quisieras explorar antes de decidir?</p></li>
            <li><span>03</span><p>¿Qué dudas tienen sobre duración, costos, requisitos o becas?</p></li>
            <li><span>04</span><p>¿Qué información oficial podrían consultar juntos?</p></li>
          </ol>
        </section>
      </section>
    );
  }

  const currentView = {
    home: renderHome,
    chat: renderChat,
    explore: renderExplore,
    results: renderResults,
    route: renderRoute,
    family: renderFamily,
    career: renderCareer,
  }[view]();
  const useCareerPortal = view === 'career' && careerOrigin !== 'results';


  return (
    <MotionConfig reducedMotion={motionPaused ? 'always' : 'user'}>
    <LayoutGroup id="worky-journey"><div className={`worky-app ${motionPaused ? 'effects-paused' : ''}`}>
      <header className="worky-header">
        <button className="worky-brand" onClick={() => navigate('home')} aria-label="Worky, inicio">
          <img src={`${ASSET}/6a65da1a872e7dc9.svg`} alt="" /><span>Worky</span>
        </button>
        <button className="worky-mobile-menu" onClick={() => setMobileMenuOpen((open) => !open)} aria-expanded={mobileMenuOpen} aria-controls="worky-navigation" aria-label={mobileMenuOpen ? 'Cerrar navegación' : 'Abrir navegación'}>{mobileMenuOpen ? <X /> : <Menu />}</button>
        <nav id="worky-navigation" className={mobileMenuOpen ? 'worky-nav open' : 'worky-nav'} aria-label="Navegación principal">
          {([
            ['home', 'Inicio'],
            ['chat', 'Conversar'],
            ['explore', 'Explorar'],
            ['results', 'Resultados'],
            ['route', 'Mi ruta'],
            ['family', 'Familias'],
          ] as const).filter(([target]) => target !== 'results' || hasSeenResults || view === 'results').map(([target, label]) => (
            <button key={target} className={view === target || (target === careerOrigin && view === 'career') ? 'active' : ''} aria-current={view === target || (target === careerOrigin && view === 'career') ? 'page' : undefined} onClick={() => navigate(target)}>{label}</button>
          ))}
        </nav>
        <div className="worky-header-actions">
          <button className="worky-privacy-link" onClick={() => setDialog('privacy')}>
            <ShieldCheck size={15} /> Privacidad
          </button>
          <button className="worky-motion-toggle" onClick={() => setMotionPaused((paused) => !paused)} aria-pressed={motionPaused}>
            {motionPaused ? 'Activar efectos' : 'Pausar efectos'}
          </button>
        </div>
      </header>
      {storageMessage && <p className="worky-storage-status" role="alert">{storageMessage}</p>}
      <main className={immersiveCareer ? 'worky-main worky-main-bleed' : 'worky-main'} ref={mainRef} tabIndex={-1}>
        {immersiveCareer ? <div className="worky-view-transition">{currentView}</div> : <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={view} className={`worky-view-transition ${useCareerPortal ? 'worky-portal-view' : ''}`} initial={motionPaused || prefersReducedMotion ? false : useCareerPortal ? { opacity: 0, clipPath: 'circle(8% at 50% 50%)' } : { opacity: 0 }} animate={useCareerPortal ? { opacity: 1, clipPath: 'circle(150% at 50% 50%)' } : { opacity: 1 }} exit={motionPaused || prefersReducedMotion ? undefined : { opacity: 0 }} transition={{ duration: motionPaused || prefersReducedMotion ? 0 : useCareerPortal ? .55 : .22, ease: [0.22, 1, 0.36, 1] }}>
            {currentView}
          </motion.div>
        </AnimatePresence>}
      </main>
      {!immersiveCareer && view !== 'chat' && view !== 'family' && <button className={`worky-floating-chat ${view === 'results' ? 'worky-floating-chat--results' : ''}`} onClick={() => navigate('chat')} aria-label="Conversar con Worky"><MessageCircle size={20} /><motion.img layoutId={view === 'results' && !motionPaused && !prefersReducedMotion ? 'worky-guide' : undefined} src={`${ASSET}/${view === 'results' ? '3dc51654daaf25e3' : '12a347f86a9c308c'}.still.webp`} alt="" /></button>}
      <footer className="worky-footer"><span>Worky · Tu orientación empieza aquí</span><span>Prototipo visual · Sin backend conectado</span><button onClick={() => setDialog('privacy')}><ShieldCheck size={14} /> Privacidad</button><button onClick={startChat}><MessageCircle size={14} /> Conversar</button></footer>
      <nav className="worky-mobile-bottom-nav" aria-label="Navegación móvil">
        <button aria-current={view === 'home' ? 'page' : undefined} onClick={() => navigate('home')}><House size={17} /><span>Inicio</span></button>
        <button aria-current={view === 'chat' ? 'page' : undefined} onClick={() => navigate('chat')}><MessageCircle size={17} /><span>Conversar</span></button>
        <button aria-current={view === 'explore' || (view === 'career' && careerOrigin === 'explore') ? 'page' : undefined} onClick={() => navigate('explore')}><Compass size={17} /><span>Explorar</span></button>
        <button aria-current={view === 'route' || (view === 'career' && careerOrigin === 'route') ? 'page' : undefined} onClick={() => navigate('route')}><Bookmark size={17} /><span>Mi ruta</span></button>
        <button aria-current={view === 'family' ? 'page' : undefined} onClick={() => navigate('family')}><Heart size={17} /><span>Familia</span></button>
      </nav>
      {dialog === 'privacy' && (
        <WorkyDialog title="Privacidad y uso de datos" onClose={() => setDialog(null)}>
          <div className="worky-dialog-copy">
            <p>Esta versión es una demostración local: las respuestas y el perfil seleccionado viven solo en el estado de esta pestaña. No se envían a un servidor ni se guardan en localStorage.</p>
            <p>El navegador guarda únicamente identificadores de carreras favoritas. No ingreses nombres completos, DNI, teléfonos, direcciones ni otros datos que te identifiquen.</p>
            <p>Elegir modo estudiante o familiar no verifica identidad. El modo familiar comienza con datos del catálogo; el estudiante debe confirmar qué carreras o señales compartir. No se comparten textos libres del chat.</p>
            <p>Los diez perfiles de muestra son ficticios. Los datos de carreras y costos son orientativos y deben verificarse con cada institución.</p>
            {storageMessage && <p className="worky-error-notice" role="alert">{storageMessage}</p>}
          </div>
          <div className="worky-actions">
            <button className="worky-button worky-button-primary" onClick={() => setDialog(null)}>Entendido</button>
          </div>
        </WorkyDialog>
      )}
      {dialog === 'reset' && (
        <WorkyDialog title="¿Borrar tu recorrido?" role="alertdialog" onClose={() => setDialog(null)}>
          <div className="worky-dialog-copy">
            <p>Se borrarán las respuestas y el perfil de esta pestaña, las carreras favoritas guardadas en este navegador, las visitas y lo que hubieras compartido con la familia. Esta acción no se puede deshacer.</p>
          </div>
          <div className="worky-actions">
            <button className="worky-button worky-button-glass" autoFocus onClick={() => setDialog(null)}>Conservar mi recorrido</button>
            <button className="worky-button worky-button-danger" onClick={clearLocalProgress}>Borrar recorrido</button>
          </div>
        </WorkyDialog>
      )}
      {dialog === 'family-share' && (
        <WorkyDialog title="Elige qué compartir" onClose={() => setDialog(null)}>
          <div className="worky-dialog-copy">
            <p>Marca las carreras que quieres conversar en familia. La selección solo estará visible en esta pestaña; no se enviará al backend. No se compartirán respuestas de texto libre ni datos identificativos.</p>
            <fieldset className="worky-share-careers">
              <legend>Carreras sugeridas · elige hasta tres</legend>
              {resultRecommendations.map(({ career }) => (
                <label key={career.id}>
                  <input
                    type="checkbox"
                    checked={familyShareSelection.includes(career.id)}
                    onChange={() => toggleFamilyShareCareer(career.id)}
                  />
                  <span><b>{career.nombre}</b><small>{career.area}</small></span>
                </label>
              ))}
              {resultRecommendations.length === 0 && <p>No hay carreras sugeridas para compartir; puedes entrar al modo familiar sin compartir.</p>}
            </fieldset>
            <label className="worky-share-signals">
              <input
                type="checkbox"
                checked={includeSignalsInShare}
                disabled={selectedQuickReplies.length === 0}
                onChange={(event) => setIncludeSignalsInShare(event.target.checked)}
              />
              Compartir también mis elecciones de respuesta rápida ({selectedQuickReplies.length}); no incluye lo que escribí.
            </label>
            {selectedQuickReplies.length === 0 && <p>Aún no hay elecciones rápidas para compartir. Puedes abrir el modo familiar solo con las carreras que agregues allí.</p>}
          </div>
          <div className="worky-actions">
            <button
              className="worky-button worky-button-primary"
              onClick={shareWithFamily}
              disabled={familyShareSelection.length === 0 && (!includeSignalsInShare || selectedQuickReplies.length === 0)}
            >
              Compartir selección y continuar
            </button>
            <button className="worky-button worky-button-glass" onClick={() => {
              setDialog(null);
              navigate('family');
            }}>Abrir sin compartir nueva información</button>
          </div>
        </WorkyDialog>
      )}
    </div></LayoutGroup>
    </MotionConfig>
  );
}
