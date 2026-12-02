'use client';

import { CareerArtwork } from './CareerArtwork';
import { CareerJourney } from './CareerJourney';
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
import { useMemo, useRef, useState, type FormEvent, type PointerEvent } from 'react';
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
  mapRecommendationPayload,
} from '@/features/worky/lib/recommendations';

type View = 'home' | 'chat' | 'explore' | 'results' | 'route' | 'career';
type CareerTab = 'day' | 'study' | 'family';

const ASSET = '/assets/worky-v6';
const AREA_SCENES: Record<AreaCarrera, string> = {
  Tecnología: `${ASSET}/10a24a1a492bc8dc.webp`,
  Ingeniería: `${ASSET}/6e9e3bf52ca04035.webp`,
  Salud: `${ASSET}/343db7fc7f1318e8.webp`,
  Negocios: `${ASSET}/a496c2a77907bcdd.webp`,
  'Sociales y comunicación': `${ASSET}/a496c2a77907bcdd.webp`,
  'Arte y diseño': `${ASSET}/e1cce228d07a4c15.webp`,
  Industria: `${ASSET}/6e9e3bf52ca04035.webp`,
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
  const [careerTab, setCareerTab] = useState<CareerTab>('day');
  const [activeHotspot, setActiveHotspot] = useState(0);
  const [cameraZoom, setCameraZoom] = useState(1);
  const [mapZoom, setMapZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [savedIds, setSavedIds] = useState<CarreraId[]>([]);
  const [visitedIds, setVisitedIds] = useState<CarreraId[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [profileId, setProfileId] = useState('');
  const [expandedCareerId, setExpandedCareerId] = useState<CarreraId | null>(null);
  const [draft, setDraft] = useState('');
  const [isNarrating, setIsNarrating] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Voz del navegador opcional; no es audio SOL.');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [hasSeenResults, setHasSeenResults] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const mapDetailRef = useRef<HTMLDivElement>(null);
  const mascotSource = (pose: string) =>
    `${ASSET}/${pose}.${motionPaused || prefersReducedMotion ? 'still.webp' : 'gif'}`;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 45, damping: 20, mass: 0.6 });
  const parallaxY = useSpring(pointerY, { stiffness: 45, damping: 20, mass: 0.6 });

  const selectedCareer = CARRERAS.find((career) => career.id === selectedCareerId) ?? CARRERAS[0];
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
  const areaCareers = selectedArea ? filteredCareers : [];

  function navigate(nextView: View) {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsNarrating(false);
    setView(nextView);
    if (nextView === 'results') setHasSeenResults(true);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'instant' : 'smooth' });
  }

  function openCareer(career: Carrera) {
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

  function submitAnswer(value = draft) {
    const answer = value.trim();
    if (!answer) return;
    setAnswers((current) => current.length < QUESTIONS.length ? [...current, answer] : current);
    setDraft('');
  }

  function handleAnswerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitAnswer();
  }

  function startChat() {
    setAnswers([]);
    setDraft('');
    navigate('chat');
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
          <button className="worky-button worky-button-glass" onClick={startChat}>Reiniciar</button>
        </div>
        <details className="worky-profile-loader">
          <summary>Modo jurado · usar uno de los {PERFILES.length} perfiles ficticios</summary>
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
                <button className="worky-button worky-button-primary" onClick={() => navigate('results')}>Explorar opciones de muestra <ArrowRight size={15} /></button>
              </div>
            )}
          </div>
        </details>
        <div className="worky-chat-progress">
          <span>{answers.length >= QUESTIONS.length ? 'Conversación completa' : `Pregunta ${answers.length + 1} de ${QUESTIONS.length}`}</span>
          <div><i style={{ width: `${(answers.length / QUESTIONS.length) * 100}%` }} /></div>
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
              <img src={mascotSource(questionPose)} alt="" />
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
                <button key={choice} onClick={() => submitAnswer(choice)}>{choice}<ArrowRight size={14} /></button>
              ))}
            </div>
            <form className="worky-chat-input" onSubmit={handleAnswerSubmit}>
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escribe tu respuesta aquí…" aria-label="Tu respuesta" maxLength={140} />
              <button type="submit" aria-label="Enviar respuesta" disabled={!isWriting}><Send size={18} /></button>
            </form>
            </>}
            <p className="worky-note">Esta experiencia todavía es una demostración local; tus respuestas no se envían a ningún servicio.</p>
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
    return (
      <section className="worky-results-page">
        <div className="worky-results-heading">
          <div><span className="worky-eyebrow"><Sparkles size={14} /> Resultados de tu conversación</span><h1>Tus rutas <span>sugeridas</span></h1><p>Opciones para explorar a tu ritmo. {recommendationPayload ? 'Recomendaciones recibidas con el contrato del agente.' : 'Esta vista muestra ejemplos del catálogo; aún no hay motor de recomendaciones conectado.'}</p></div>
          <img src={answers.length >= QUESTIONS.length ? mascotSource('3dc51654daaf25e3') : `${ASSET}/523d82d431270564.webp`} alt="" />
        </div>
        {recommendationPayload
          ? backendRecommendations?.ok
            ? <div className="worky-backend-notice">Recomendaciones recibidas del servicio de orientación.</div>
            : backendRecommendations && <div className="worky-error-notice" role="alert">{backendRecommendations.error}</div>
          : <div className="worky-demo-notice">Sugerencias de muestra · No son recomendaciones personalizadas. Los datos de carreras provienen del catálogo del proyecto.</div>}
        {activeProfile && <div className="worky-profile-summary"><b>Perfil ficticio {activeProfile.id}</b><span>{activeProfile.edad} años · {activeProfile.ciudad}</span><span>Intereses: {activeProfile.intereses.join(' · ')}</span><span>Presupuesto indicado: S/ {activeProfile.presupuestoMensualSoles.toLocaleString('es-PE')}/mes</span></div>}
        {backendRecommendations?.ok
          ? <div className="worky-backend-summary"><p>{recommendationPayload?.resumenHallazgos}</p><p><b>Para conversar en familia:</b> {recommendationPayload?.invitacionFamilia}</p></div>
          : !recommendationPayload && <p className="worky-results-explanation">Estas razones muestran coincidencias de palabras entre tus respuestas o el perfil ficticio y los intereses del catálogo. No son un puntaje ni una recomendación generada por el agente.</p>}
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
    if (immersiveCareer) {
      return (
        <CareerJourney
          career={selectedCareer}
          motionOff={motionPaused || Boolean(prefersReducedMotion)}
          saved={savedIds.includes(selectedCareer.id)}
          onSave={() => toggleSaved(selectedCareer.id)}
          onBack={() => navigate('explore')}
          onResults={() => navigate('results')}
          onToggleMotion={() => setMotionPaused((paused) => !paused)}
        />
      );
    }
    const scene = AREA_SCENES[selectedCareer.area];
    const activeDay = selectedCareer.unDiaEnLaVida[activeHotspot] ?? selectedCareer.resumenSimple;
    return (
      <section className="worky-career-detail">
        <button className="worky-back-button" onClick={() => navigate('explore')}><ChevronLeft size={17} /> Volver a explorar</button>
        <div className="worky-career-detail-heading">
          <div><span className="worky-eyebrow"><Compass size={14} /> Explora esta carrera</span><h1>{selectedCareer.nombre}</h1><p>{selectedCareer.resumenSimple}</p><button className={`worky-button ${savedIds.includes(selectedCareer.id) ? 'worky-button-saved' : 'worky-button-glass'}`} onClick={() => toggleSaved(selectedCareer.id)}><Heart size={16} fill={savedIds.includes(selectedCareer.id) ? 'currentColor' : 'none'} />{savedIds.includes(selectedCareer.id) ? 'Guardada en mi ruta' : 'Guardar carrera'}</button></div>
          <CareerArtwork id={selectedCareer.id} variant="detail" />
        </div>
        <div className="worky-career-detail-layout">
          <div className="worky-career-scene">
            <div className="worky-camera-toolbar">
              <span>RECORRIDO INTERACTIVO</span>
              <button onClick={() => setCameraZoom((zoom) => Math.max(1, Number((zoom - 0.1).toFixed(1))))} aria-label="Alejar escenario" disabled={cameraZoom <= 1}><Minus size={15} /></button>
              <button onClick={() => setCameraZoom(1)} aria-label="Restablecer zoom">{Math.round(cameraZoom * 100)}%</button>
              <button onClick={() => setCameraZoom((zoom) => Math.min(1.5, Number((zoom + 0.1).toFixed(1))))} aria-label="Acercar escenario" disabled={cameraZoom >= 1.5}><Plus size={15} /></button>
            </div>
            <div className="worky-career-canvas">
              <motion.img animate={{ scale: cameraZoom }} transition={{ type: 'spring', stiffness: 120, damping: 22 }} src={scene} alt={`Ilustración conceptual del área ${selectedCareer.area}`} />
              <svg viewBox="0 0 1000 650" preserveAspectRatio="none" aria-hidden="true"><motion.path d="M170 300 C260 185 360 425 480 300 S690 185 820 320" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.7 }} /></svg>
              {[0, 1, 2].map((point) => (
                <button
                  key={point}
                  className={`worky-career-hotspot ${activeHotspot === point ? 'active' : ''}`}
                  style={{ left: `${[25, 50, 77][point]}%`, top: `${[44, 32, 58][point]}%` }}
                  onClick={() => { setActiveHotspot(point); setCareerTab('day'); setCameraZoom(1.15); }}
                  aria-label={`Punto interactivo ${point + 1}`}
                  aria-pressed={activeHotspot === point}
                >
                  {point + 1}
                </button>
              ))}
            </div>
            <div className="worky-scene-caption"><b>{selectedCareer.nombre}</b><span>Escenario ilustrativo del área {selectedCareer.area}; no representa un centro de estudios real.</span></div>
          </div>
          <article className="worky-career-info">
            <div className="worky-tabs">
              <button className={careerTab === 'day' ? 'active' : ''} onClick={() => setCareerTab('day')}>Un día típico</button>
              <button className={careerTab === 'study' ? 'active' : ''} onClick={() => setCareerTab('study')}>Qué aprenderás</button>
              <button className={careerTab === 'family' ? 'active' : ''} onClick={() => setCareerTab('family')}>Información</button>
            </div>
            {careerTab === 'day' && <><span className="worky-eyebrow">Ejemplo ilustrativo · Punto {activeHotspot + 1}</span><h2>Un día en {selectedCareer.nombre}</h2><div className="worky-detail-list"><div><span>{activeHotspot + 1}</span><p>{activeDay}</p></div></div><div className="worky-day-points">{selectedCareer.unDiaEnLaVida.map((item, index) => <button key={item} className={activeHotspot === index ? 'active' : ''} onClick={() => { setActiveHotspot(index); setCameraZoom(1.15); }}>Punto {index + 1}<span>{item}</span></button>)}</div></>}
            {careerTab === 'study' && <><span className="worky-eyebrow">Cursos relacionados</span><h2>Lo que podrías aprender</h2><div className="worky-study-tags">{selectedCareer.cursosRelacionados.map((course) => <span key={course}>{course}</span>)}</div><h3>Temas clave</h3><div className="worky-detail-list">{selectedCareer.temasClaveSimple.map((item) => <div key={item.titulo}><span><Sparkles size={14} /></span><p><b>{item.titulo}</b>{item.explicacion}</p></div>)}</div></>}
            {careerTab === 'family' && <><span className="worky-eyebrow">Información para conversar en familia</span><h2>Datos de la carrera</h2><div className="worky-fact-list"><p><b>Formación</b>{selectedCareer.tipo}</p><p><b>Duración</b>{selectedCareer.duracionAnios} años</p><p><b>Pensión mensual referencial</b>{formatPensionRange(selectedCareer)}</p><p><b>Requisitos</b>{selectedCareer.requisitos.join(' · ')}</p><p><b>Salidas laborales</b>{selectedCareer.salidasLaborales.join(' · ')}</p></div></>}
            <div className="worky-voice-player">
              <button className="worky-button worky-button-glass" onClick={toggleNarration}>{isNarrating ? 'Detener narración' : 'Escuchar descripción'} <span aria-hidden="true">{isNarrating ? '■' : '▶'}</span></button>
              <span role="status">{voiceStatus}</span>
            </div>
            <div className="worky-detail-actions"><button className="worky-button worky-button-primary" onClick={() => navigate('results')}>Volver a mis opciones <ArrowRight size={16} /></button><button className="worky-button worky-button-glass" onClick={() => navigate('route')}>Ver mi ruta</button></div>
          </article>
        </div>
      </section>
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
            <button key={target} className={view === target || (target === 'explore' && view === 'career') ? 'active' : ''} onClick={() => navigate(target)}>{label}</button>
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
      {!immersiveCareer && <button className="worky-floating-chat" onClick={() => navigate('chat')} aria-label="Conversar con Worky"><MessageCircle size={20} /><img src={`${ASSET}/12a347f86a9c308c.still.webp`} alt="" /></button>}
      <footer className="worky-footer"><span>Worky · Tu orientación empieza aquí</span><span>Prototipo visual · Sin backend conectado</span><button onClick={startChat}><MessageCircle size={14} /> Conversar</button></footer>
    </div>
    </MotionConfig>
  );
}
