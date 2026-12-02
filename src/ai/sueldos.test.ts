import { describe, expect, it } from 'vitest';
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { agentCareerQa } from './agent-service';
import { FALLBACK_DEMOS } from './fallback-demos.generated';
import { fallbackCareerQa, respuestaDeterminista } from './fallback-service';
import { describirPension, fichaById } from './fichas';
import { cifrasPermitidas, revisarTexto, revisarTextoParaEstudiante } from './guards';
import type { LlmClient, LlmMessage } from './llm';
import { mockCareerQa } from './mock-service';
import { ChatResponseSchema, type CareerQaRequest } from './schemas';
import {
  corregirTipeo,
  esPreguntaDeCosto,
  esPreguntaDeSueldo,
  mencionaSueldo,
  pensionSinAclarar,
  RESPUESTA_SIN_SUELDO,
  tieneSenalDeDinero,
} from './sueldos';
import { handleChat } from './worky-service';

const qa = (content: string, activeCarreraId: CareerQaRequest['activeCarreraId'] = 'C27'): CareerQaRequest => ({
  mode: 'career_qa',
  activeCarreraId,
  messages: [{ role: 'user', content }],
});

/** LLM falso: falla si alguien lo llama. */
const llmQueNoDebeLlamarse: LlmClient = {
  model: 'no-llamar',
  async chat() {
    throw new Error('El modelo NO debía ser llamado');
  },
};

/** LLM falso con guion de llamadas a herramientas; guarda los mensajes que recibió. */
function llmConGuion(llamadas: { name: string; args: Record<string, unknown> }[]) {
  const vistos: LlmMessage[][] = [];
  const llm: LlmClient = {
    model: 'fake',
    async chat(messages) {
      vistos.push([...messages]);
      const paso = llamadas[vistos.length - 1];
      if (!paso) throw new Error('guion agotado');
      return { role: 'assistant', content: '', tool_calls: [{ function: { name: paso.name, arguments: paso.args } }] };
    },
  };
  return { llm, vistos };
}

const ultimoTool = (messages: LlmMessage[]) => [...messages].reverse().find((m) => m.role === 'tool');

// ---------------------------------------------------------------------------
// Capa 3: detector (primer filtro)
// ---------------------------------------------------------------------------

describe('Capa 3 — detector de preguntas de ingresos', () => {
  const SI = [
    '¿Se gana bien en esto?',
    '¿Cuánto gana un desarrollador?',
    '¿Cuánto voy a ganar al terminar?',
    '¿Cuál es el sueldo?',
    'SUELDO??',
    '¿Cuál es el salario promedio?',
    '¿Cuáles son los ingresos de un egresado?',
    '¿Pagan bien?',
    '¿Es rentable?',
    '¿Cuántas lucas se gana?',
    // Casos reportados que el commit d552ceb NO detectaba:
    '¿Cuánto cobra un programador?',
    '¿Cuánto me van a pagar cuando trabaje?',
    '¿Cuál es la paga?',
    '¿Se puede vivir bien de esto?',
    '¿Con esto voy a tener plata?',
    'cuanto gna un tecnico',
    '¿Es bien pagado?',
    // Errores de tipeo
    'cual es el suledo',
    'cuanto gnaa al mes',
    '¿es rentabel?',
  ];
  const NO = [
    '¿Cuánto cuesta?',
    '¿Cuánto cobran de pensión?',
    '¿Cuánto cobra el instituto?',
    '¿Cuánto cobran por estudiar esto?',
    '¿Cuánto cobran de matrícula?',
    '¿Cuánto se paga de pensión?',
    '¿Cuánto tengo que pagar al mes?',
    '¿Mi familia puede pagar la pensión?',
    '¿Cuáles son los requisitos de ingreso?',
    '¿Hay examen de ingreso?',
    '¿Puedo ganar experiencia antes de terminar?',
    '¿Se gana experiencia en las prácticas?',
    'Tengo ganas de estudiar esto',
    '¿Se trabaja con suelos y concreto?',
    '¿Dónde puedo trabajar?',
    '¿Cuánto dura?',
    '¿Hay beca u opción pública?',
  ];

  it.each(SI)('detecta: %s', (p) => expect(esPreguntaDeSueldo(p)).toBe(true));
  it.each(NO)('NO se activa con: %s', (p) => expect(esPreguntaDeSueldo(p)).toBe(false));

  it('corrige errores de tipeo sin tocar palabras reales parecidas', () => {
    expect(corregirTipeo('cuanto gna un tecnico')).toBe('cuanto gana un tecnico');
    expect(corregirTipeo('cual es el suledo')).toBe('cual es el sueldo');
    expect(corregirTipeo('tengo ganas de estudiar')).toBe('tengo ganas de estudiar');
    expect(corregirTipeo('trabaja con suelos')).toBe('trabaja con suelos');
  });

  it('reconoce preguntas de costo de estudiar', () => {
    expect(esPreguntaDeCosto('¿Cuánto cobran de pensión?')).toBe(true);
    expect(esPreguntaDeCosto('¿Cuánto tengo que pagar?')).toBe(true);
    expect(esPreguntaDeCosto('¿Se puede vivir bien de esto?')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Respuesta fija
// ---------------------------------------------------------------------------

describe('Respuesta fija sobre ingresos', () => {
  it('dice que no tenemos el dato y no menciona la pensión ni cifras', () => {
    const todo = `${RESPUESTA_SIN_SUELDO.texto} ${RESPUESTA_SIN_SUELDO.invitacionFamilia}`;
    expect(todo).toContain('No tenemos datos de sueldos');
    expect(todo.toLowerCase()).not.toContain('pensi');
    expect(todo).not.toMatch(/\d|S\//);
  });

  it('con el detector, el agente responde sin llamar al modelo', async () => {
    const res = ChatResponseSchema.parse(await agentCareerQa(qa('¿Se puede vivir bien de esto?'), llmQueNoDebeLlamarse));
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
    expect(res.meta.model).toBe('regla-sueldos');
  });

  it.each(['ollama', 'fallback', 'mock'] as const)('se aplica en el modo %s', async (provider) => {
    const res = await handleChat(qa('¿Cuánto cobra un programador?'), { provider, llm: llmQueNoDebeLlamarse });
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
  });
});

// ---------------------------------------------------------------------------
// Capa 2: herramienta del agente
// ---------------------------------------------------------------------------

describe('Capa 2 — herramienta responder_sin_datos_de_ingresos', () => {
  const NO_DETECTADA = '¿Voy a poder comprarme un carro con lo que gane?';

  it('si el modelo reconoce una pregunta de ingresos que el detector no conoce, el código responde el texto fijo', async () => {
    expect(esPreguntaDeSueldo(NO_DETECTADA)).toBe(false); // la decide el modelo, no el detector
    const { llm } = llmConGuion([{ name: 'responder_sin_datos_de_ingresos', args: { motivo: 'comprar un carro' } }]);
    const res = ChatResponseSchema.parse(await agentCareerQa(qa(NO_DETECTADA), llm));
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
    expect(res.meta).toMatchObject({ source: 'model', toolCalls: ['responder_sin_datos_de_ingresos'] });
  });

  it('si el modelo la usa para una pregunta de costo, se rechaza y responde la pensión', async () => {
    const { llm, vistos } = llmConGuion([
      { name: 'responder_sin_datos_de_ingresos', args: {} },
      { name: 'responder_estudiante', args: { texto: 'La pensión, que es lo que se paga por estudiar, tiene opción pública o beca.' } },
    ]);
    const res = await agentCareerQa(qa('¿Cuánto cobran de pensión?'), llm);
    expect(ultimoTool(vistos[1])?.content).toContain('no sobre ingresos');
    // La cifra la agrega el código desde el CSV, pegada al nombre de la carrera.
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toContain('Desarrollo de Software: 3 años; pensión (lo que se paga por estudiar): Desde S/ 0');
  });

  it('si el modelo la usa para una pregunta sin señal de dinero, se rechaza (falso positivo real del modelo)', async () => {
    const pregunta = '¿Se puede trabajar mientras se estudia esta carrera?';
    expect(tieneSenalDeDinero(pregunta)).toBe(false);
    const { llm, vistos } = llmConGuion([
      { name: 'responder_sin_datos_de_ingresos', args: {} },
      { name: 'responder_estudiante', args: { texto: 'Sí, es un programa técnico corto y puedes trabajar en programación.' } },
    ]);
    const res = await agentCareerQa(qa(pregunta), llm);
    expect(ultimoTool(vistos[1])?.content).toContain('no habla de dinero');
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toContain('programación');
  });

  it('las preguntas de ingresos sin palabras del detector sí tienen señal de dinero', () => {
    for (const p of [
      '¿Voy a poder comprarme un carro con lo que gane?',
      '¿Me va a alcanzar para mantener a mi familia?',
      '¿Me irá bien económicamente?',
    ]) {
      expect(tieneSenalDeDinero(p), p).toBe(true);
    }
  });

  it('si el modelo responde con texto propio sobre ingresos, debe reescribir o usar la herramienta', async () => {
    const { llm, vistos } = llmConGuion([
      { name: 'responder_estudiante', args: { texto: 'Sí, puedes vivir bien porque la pensión va hasta 900 soles al mes.' } },
      { name: 'responder_sin_datos_de_ingresos', args: {} },
    ]);
    const res = await agentCareerQa(qa('¿Me va a alcanzar para mantener a mi familia?'), llm);
    const error = ultimoTool(vistos[1])?.content ?? '';
    expect(error).toContain('no tiene datos de sueldos');
    expect(error).toContain('responder_sin_datos_de_ingresos');
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
  });
});

// ---------------------------------------------------------------------------
// Capa 1: la pensión siempre como pago y nada de ingresos en lo que escribe el modelo
// ---------------------------------------------------------------------------

describe('Capa 1 — lo que escribe el modelo', () => {
  it.each([
    'Sí, puedes vivir bien porque la pensión va hasta 900 soles al mes.', // caso reportado
    'Se puede ganar hasta S/ 900 al mes.',
    'Un programador cobra S/ 900 al mes.',
    'Es una carrera bien pagada.',
    'Con esto vas a tener plata.',
    'Ese rango se basa en el promedio de salarios iniciales.',
  ])('rechaza ingresos: %s', (texto) => {
    expect(mencionaSueldo(texto)).toBe(true);
  });

  it.each([
    'La pensión, que es lo que se paga por estudiar, va desde S/ 0 hasta S/ 900/mes.',
    'El instituto cobra una pensión desde S/ 0 hasta S/ 900 por estudiar.',
    'Puedes ganar experiencia en prácticas desde el primer año.',
    'Para entrar se pide una evaluación de ingreso.',
  ])('permite: %s', (texto) => {
    expect(mencionaSueldo(texto)).toBe(false);
  });

  it('exige aclarar la pensión como pago en cada oración que la menciona', () => {
    expect(pensionSinAclarar('La pensión va hasta S/ 900 al mes.')).toHaveLength(1);
    expect(pensionSinAclarar('La pensión, que es lo que se paga por estudiar, va hasta S/ 900/mes.')).toEqual([]);
    expect(pensionSinAclarar('Dura 3 años. Puedes trabajar en programación.')).toEqual([]);
    const permitidas = cifrasPermitidas([fichaById('C27')]);
    expect(revisarTextoParaEstudiante('La pensión va hasta S/ 900.', permitidas).join(' ')).toContain('paga por estudiar');
    // Las preguntas del agente no necesitan la aclaración:
    expect(revisarTexto('¿Tu familia puede pagar pensión?', new Set())).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Respaldo y mock: la pensión siempre como pago
// ---------------------------------------------------------------------------

describe('Respaldo y respuestas fijas', () => {
  it('sin modelo, frases nuevas con señal de dinero (y que no son de costo) reciben el texto fijo', () => {
    const ficha = fichaById('C27');
    for (const p of ['¿Con este trabajo podré ayudar con los gastos de mi casa?', '¿Cuánto cae al mes trabajando de esto?', '¿Me irá bien económicamente?']) {
      expect(esPreguntaDeSueldo(p), p).toBe(false);
      expect(respuestaDeterminista(p, ficha), p).toEqual(RESPUESTA_SIN_SUELDO);
    }
    expect(respuestaDeterminista('¿Es cara?', ficha).texto).toContain(describirPension(ficha));
  });

  it('"¿Cuánto cobran de pensión?" responde el costo, aclarado como pago', () => {
    const res = fallbackCareerQa(qa('¿Cuánto cobran de pensión?'), 'test');
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toContain(describirPension(fichaById('C27')));
  });

  it('toda respuesta determinista que menciona la pensión la aclara, en las 40 carreras', () => {
    const preguntas = ['¿Cuánto cuesta?', '¿Hay beca?', '¿Cuánto cobran de pensión?', 'Cuéntame de la carrera', '¿Cuánto dura?'];
    for (const carrera of CARRERAS_BASE) {
      for (const p of preguntas) {
        const r = respuestaDeterminista(p, fichaById(carrera.id));
        expect(pensionSinAclarar(r.texto), `${carrera.id} ${p}`).toEqual([]);
        expect(mencionaSueldo(r.texto)).toBe(false);
      }
    }
  });

  it('las respuestas fijas del mock también la aclaran', () => {
    const res = mockCareerQa(qa('¿Cuánto cuesta?'));
    expect(res.type === 'respuesta_carrera' && pensionSinAclarar(res.respuesta.texto)).toEqual([]);
  });

  // Ninguna pregunta sugerida del mini-chat es de ingresos: si aparece el texto fijo
  // ("No tenemos datos de sueldos") es un falso positivo del modelo y también falla.
  it('respuestas precalculadas: sin ingresos y con la pensión aclarada', () => {
    const malas: string[] = [];
    for (const [id, respuestas] of Object.entries(FALLBACK_DEMOS.respuestasCarrera)) {
      for (const { pregunta, respuesta } of respuestas ?? []) {
        for (const t of [respuesta.texto, respuesta.invitacionFamilia ?? '']) {
          if (mencionaSueldo(t) || pensionSinAclarar(t).length > 0) malas.push(`${id} "${pregunta}": ${t}`);
        }
      }
    }
    for (const [id, rec] of Object.entries(FALLBACK_DEMOS.recomendaciones)) {
      for (const t of [rec!.resumenHallazgos, rec!.invitacionFamilia, ...rec!.recomendaciones.map((r) => r.porQueEncaja)]) {
        if (mencionaSueldo(t) || pensionSinAclarar(t).length > 0) malas.push(`${id}: ${t}`);
      }
    }
    expect(malas).toEqual([]);
  });
});
