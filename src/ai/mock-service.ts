/**
 * Respuestas FIJAS de /api/chat (modo WORKY_AI_PROVIDER=mock).
 *
 * Sirven para que el frontend pueda construir y probar las 3 fases sin
 * depender del modelo. Respetan exactamente el contrato de schemas.ts.
 */
import { describirPension, fichaById, fichaBySlug } from './fichas';
import {
  AVISO_ORIENTACION,
  MAX_PREGUNTAS_DISCOVERY,
  type CareerQaRequest,
  type ChatResponse,
  type DiscoveryRequest,
  type EmitirRecomendacionesOutput,
  type PresentarPreguntaPayload,
} from './schemas';

export const MOCK_PREGUNTAS: readonly PresentarPreguntaPayload[] = [
  {
    numeroPregunta: 1,
    pregunta: 'Imagina un sábado libre. ¿Qué te gustaría hacer?',
    opcionesRapidas: ['Armar o reparar algo', 'Crear algo en la compu', 'Ayudar a alguien', 'Organizar un plan'],
    esRestriccionPractica: false,
  },
  {
    numeroPregunta: 2,
    pregunta: 'En un trabajo grupal, ¿qué parte prefieres hacer?',
    opcionesRapidas: ['Resolver lo difícil', 'Diseñar la presentación', 'Coordinar al equipo', 'Revisar los datos'],
    esRestriccionPractica: false,
  },
  {
    numeroPregunta: 3,
    pregunta: '¿Qué curso del colegio se te hace más fácil?',
    opcionesRapidas: ['Matemática', 'Comunicación', 'Ciencia y Tecnología', 'Arte y Cultura'],
    esRestriccionPractica: false,
  },
  {
    numeroPregunta: 4,
    pregunta: '¿Dónde te imaginas trabajando?',
    opcionesRapidas: ['En una oficina con computadoras', 'En un taller o en campo', 'Con personas cara a cara', 'Desde casa, creando'],
    esRestriccionPractica: false,
  },
  {
    numeroPregunta: 5,
    pregunta: 'Cuando algo no funciona, ¿qué haces primero?',
    opcionesRapidas: ['Busco la causa paso a paso', 'Pido ayuda y lo conversamos', 'Pruebo ideas nuevas', 'Sigo un manual'],
    esRestriccionPractica: false,
  },
  {
    numeroPregunta: 6,
    pregunta: '¿Qué te queda mejor: estudiar algo corto para trabajar pronto o una carrera larga?',
    opcionesRapidas: ['Algo corto (3 años)', 'Universidad (5 años o más)', 'Opción pública o con beca', 'Aún no lo sé'],
    esRestriccionPractica: true,
  },
];

if (MOCK_PREGUNTAS.length !== MAX_PREGUNTAS_DISCOVERY) {
  throw new Error('MOCK_PREGUNTAS debe tener MAX_PREGUNTAS_DISCOVERY preguntas');
}

/** Recomendación fija pensada para P01 (Lima, tecnología, S/ 800, prefiere carrera corta). */
export const MOCK_RECOMENDACIONES: EmitirRecomendacionesOutput = {
  resumenHallazgos:
    'Te gusta la tecnología y programar, y tienes buena lógica y paciencia. También quieres empezar a trabajar pronto sin gastar más de lo que tu familia puede.',
  invitacionFamilia:
    'Revisen juntos las tres opciones: comparen duración, lo que se paga por estudiar (pensión) y qué harías en un día normal. La decisión final es tuya y de tu familia.',
  recomendaciones: [
    {
      slug: 'desarrollo-de-software',
      etiquetaAfinidad: 'Afinidad muy alta',
      porQueEncaja:
        'Es un programa técnico de 3 años centrado en programar, lo que más te gusta, y lo que se paga por estudiar (pensión) entra en tu presupuesto.',
    },
    {
      slug: 'ingenieria-de-sistemas',
      etiquetaAfinidad: 'Buen equilibrio práctico',
      porQueEncaja:
        'Usa tu fuerte en Matemática y lógica. Es más larga, pero tiene opción pública, así que pagar la pensión de estudios no tiene por qué ser un freno.',
    },
    {
      slug: 'redes-y-computacion-en-la-nube',
      etiquetaAfinidad: 'Alternativa a explorar',
      porQueEncaja:
        'Es técnica y corta, para trabajar pronto en tecnología, pero más enfocada en cómo se conectan los equipos que en programar.',
    },
  ],
};

function mockMeta() {
  return { source: 'mock' as const, model: 'mock', latencyMs: 0, toolCalls: [] as string[] };
}

export function mockDiscovery(request: DiscoveryRequest): ChatResponse {
  const preguntasHechas = request.messages.filter((m) => m.role === 'assistant').length;

  if (request.resultadoDirecto || preguntasHechas >= MAX_PREGUNTAS_DISCOVERY) {
    return {
      type: 'recomendaciones',
      recomendaciones: MOCK_RECOMENDACIONES,
      fichas: MOCK_RECOMENDACIONES.recomendaciones.map((r) => fichaBySlug(r.slug)),
      aviso: AVISO_ORIENTACION,
      meta: mockMeta(),
    };
  }

  return {
    type: 'pregunta',
    pregunta: MOCK_PREGUNTAS[preguntasHechas],
    aviso: AVISO_ORIENTACION,
    meta: mockMeta(),
  };
}

export function mockCareerQa(request: CareerQaRequest): ChatResponse {
  const ficha = fichaById(request.activeCarreraId);
  const texto =
    `${ficha.nombre} es un ${ficha.tipo.toLowerCase()} de ${ficha.duracionAnios} años. ` +
    `${describirPension(ficha)} ` +
    `Requisitos: ${ficha.requisitos.join(', ')}. ` +
    `Puedes trabajar en: ${ficha.salidasLaborales.join(', ')}.`;

  return {
    type: 'respuesta_carrera',
    carreraId: ficha.id,
    respuesta: {
      texto,
      invitacionFamilia: 'Conversa estos datos con tu familia y anota tus dudas para preguntarlas en la institución.',
    },
    ficha,
    aviso: AVISO_ORIENTACION,
    meta: mockMeta(),
  };
}
