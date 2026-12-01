import { describe, expect, it } from 'vitest';
import { agentCareerQa } from './agent-service';
import { FALLBACK_DEMOS } from './fallback-demos.generated';
import { fallbackCareerQa, respuestaDeterminista } from './fallback-service';
import { fichaById } from './fichas';
import { cifrasPermitidas, revisarTexto } from './guards';
import type { LlmClient, LlmMessage } from './llm';
import { ChatResponseSchema, type CareerQaRequest } from './schemas';
import { esPreguntaDeSueldo, mencionaSueldo, RESPUESTA_SIN_SUELDO } from './sueldos';
import { handleChat } from './worky-service';

const qa = (content: string, activeCarreraId: CareerQaRequest['activeCarreraId'] = 'C27'): CareerQaRequest => ({
  mode: 'career_qa',
  activeCarreraId,
  messages: [{ role: 'user', content }],
});

/** LLM falso: falla si alguien lo llama (las preguntas de sueldo no deben llegar al modelo). */
const llmQueNoDebeLlamarse: LlmClient = {
  model: 'no-llamar',
  async chat() {
    throw new Error('El modelo NO debía ser llamado para una pregunta de sueldo');
  },
};

describe('Detector de preguntas de sueldo', () => {
  const SI = [
    '¿Se gana bien en esto?', // el caso del bug
    'se gana bien?',
    '¿Cuánto gana un desarrollador?',
    'cuanto se gana',
    '¿Cuánto voy a ganar al terminar?',
    '¿Cuánto podré ganar?',
    '¿Cuál es el sueldo?',
    'SUELDO??',
    '¿Cuál es el salario promedio?',
    '¿Qué remuneración tiene?',
    '¿Cuáles son los ingresos de un egresado?',
    '¿Tiene buen ingreso mensual?',
    '¿Pagan bien?',
    '¿Cuánto me pagarían?',
    '¿Te pagan mucho?',
    '¿Es rentable?',
    '¿Da plata?',
    '¿Cuántas lucas se gana?',
    '¿Se gana mucho dinero?',
    '¿Ganan bien los técnicos?',
  ];
  const NO = [
    '¿Cuánto cuesta?',
    '¿Cuánto se paga de pensión?',
    '¿Cuánto tengo que pagar al mes?',
    '¿Mi familia puede pagar la pensión?',
    '¿Cuáles son los requisitos de ingreso?',
    '¿Hay examen de ingreso?',
    '¿Puedo ganar experiencia antes de terminar?',
    '¿Se gana experiencia en las prácticas?',
    '¿Dónde puedo trabajar?',
    '¿Cuánto dura?',
    '¿Hay beca u opción pública?',
    '¿Cuál es la diferencia con Ingeniería de Software?',
  ];

  it.each(SI)('detecta: %s', (pregunta) => {
    expect(esPreguntaDeSueldo(pregunta)).toBe(true);
  });

  it.each(NO)('NO se activa con: %s', (pregunta) => {
    expect(esPreguntaDeSueldo(pregunta)).toBe(false);
  });
});

describe('Respuesta fija sobre sueldos', () => {
  it('dice que no tenemos el dato y no menciona la pensión ni cifras', () => {
    const todo = `${RESPUESTA_SIN_SUELDO.texto} ${RESPUESTA_SIN_SUELDO.invitacionFamilia}`;
    expect(todo).toContain('No tenemos datos de sueldos');
    expect(todo.toLowerCase()).not.toContain('pensi');
    expect(todo).not.toMatch(/\d|S\//);
  });

  it('el agente responde el texto fijo sin llamar al modelo (caso del bug: C27)', async () => {
    const res = ChatResponseSchema.parse(await agentCareerQa(qa('¿Se gana bien en esto?'), llmQueNoDebeLlamarse));
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
    expect(res.meta).toMatchObject({ model: 'regla-sueldos', toolCalls: [] });
  });

  it.each(['ollama', 'fallback', 'mock'] as const)('se aplica en el modo %s', async (provider) => {
    const res = await handleChat(qa('¿Cuánto gana un técnico?'), { provider, llm: llmQueNoDebeLlamarse });
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
  });

  it('el respaldo también la usa, aunque la pregunta tenga palabras de pensión', () => {
    expect(respuestaDeterminista('¿Pagan bien?', fichaById('C27'))).toEqual(RESPUESTA_SIN_SUELDO);
    const res = fallbackCareerQa(qa('¿Se gana bien en esto?'), 'test');
    expect(res.type === 'respuesta_carrera' && res.respuesta).toEqual(RESPUESTA_SIN_SUELDO);
  });

  it('las preguntas de costo siguen respondiendo la pensión del CSV', () => {
    const ficha = fichaById('C27');
    expect(respuestaDeterminista('¿Cuánto cuesta?', ficha).texto).toContain(ficha.pensionTexto);
  });
});

describe('Guarda de salida: el modelo no puede hablar de sueldos', () => {
  it.each([
    'Se puede ganar hasta S/ 900 al mes.', // el texto del bug
    'La universitaria puede ganar hasta S/ 1,800/mes.',
    'Ese rango se basa en el promedio de salarios iniciales.',
    'El sueldo depende de la empresa.',
    'Te permite trabajar para ganar experiencia y dinero.',
    'Los ingresos de un egresado varían.',
  ])('rechaza: %s', (texto) => {
    expect(mencionaSueldo(texto)).toBe(true);
    expect(revisarTexto(texto, new Set([900, 1800])).join(' ')).toContain('no tiene datos de sueldos');
  });

  it.each([
    'La pensión va desde S/ 0 hasta S/ 900 al mes.',
    'Puedes ganar experiencia en prácticas desde el primer año.',
    'Para entrar se pide una evaluación de ingreso.',
    'Dura 3 años y puedes trabajar en programación.',
  ])('permite: %s', (texto) => {
    expect(mencionaSueldo(texto)).toBe(false);
  });

  it('si el modelo confunde pensión con sueldo en otra pregunta, debe reescribir', async () => {
    const respuestas: LlmMessage[] = [
      {
        role: 'assistant',
        content: '',
        tool_calls: [{ function: { name: 'responder_estudiante', arguments: { texto: 'Dura 3 años y se puede ganar hasta S/ 900 al mes.' } } }],
      },
      {
        role: 'assistant',
        content: '',
        tool_calls: [{ function: { name: 'responder_estudiante', arguments: { texto: 'Dura 3 años y puedes trabajar en programación.' } } }],
      },
    ];
    const vistos: LlmMessage[][] = [];
    const llm: LlmClient = {
      model: 'fake',
      async chat(messages) {
        vistos.push([...messages]);
        return respuestas[vistos.length - 1];
      },
    };
    const res = await agentCareerQa(qa('¿Puedo trabajar al terminar los 3 años?'), llm);
    expect(vistos[1].at(-1)?.content).toContain('no tiene datos de sueldos');
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toBe('Dura 3 años y puedes trabajar en programación.');
  });
});

describe('Respuestas precalculadas del respaldo', () => {
  it('ninguna habla de sueldos ni trae cifras fuera de su ficha', () => {
    const malas: string[] = [];
    for (const [id, respuestas] of Object.entries(FALLBACK_DEMOS.respuestasCarrera)) {
      for (const { pregunta, respuesta } of respuestas ?? []) {
        const textos = [respuesta.texto, respuesta.invitacionFamilia ?? ''];
        if (textos.some(mencionaSueldo)) malas.push(`${id} "${pregunta}": ${respuesta.texto}`);
      }
    }
    expect(malas).toEqual([]);
  });

  it('las recomendaciones precalculadas tampoco hablan de sueldos', () => {
    for (const rec of Object.values(FALLBACK_DEMOS.recomendaciones)) {
      const textos = [rec!.resumenHallazgos, rec!.invitacionFamilia, ...rec!.recomendaciones.map((r) => r.porQueEncaja)];
      expect(textos.filter(mencionaSueldo)).toEqual([]);
    }
  });
});

// Mantiene las cifras del CSV permitidas para C27 (control de que la guarda de cifras sigue igual).
it('la guarda de cifras sigue aceptando la pensión real de C27', () => {
  expect(revisarTexto('Pensión desde S/ 0 hasta S/ 900/mes.', cifrasPermitidas([fichaById('C27')]))).toEqual([]);
});
