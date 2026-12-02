import { describe, expect, it } from 'vitest';
import { agentCareerQa, agentDiscovery, faseDiscovery } from './agent-service';
import type { LlmClient, LlmMessage, LlmToolDefinition } from './llm';
import { fichaById, fichaBySlug, lineaDatosOficiales } from './fichas';
import { quitarOracionesConCifras } from './tools';
import {
  ChatResponseSchema,
  type CareerQaRequest,
  type ChatMessage,
  type ChatResponse,
  type DiscoveryRequest,
} from './schemas';
import { handleChat } from './worky-service';

type Paso = (messages: LlmMessage[], tools: LlmToolDefinition[]) => LlmMessage;

/** LLM falso: ejecuta un guion de respuestas y guarda lo que recibió. */
function fakeLlm(pasos: Paso[]) {
  const llamadas: { messages: LlmMessage[]; tools: string[] }[] = [];
  const llm: LlmClient = {
    model: 'fake',
    async chat(messages, tools) {
      llamadas.push({ messages: [...messages], tools: tools.map((t) => t.function.name) });
      const paso = pasos[llamadas.length - 1];
      if (!paso) throw new Error('guion agotado');
      return paso(messages, tools);
    },
  };
  return { llm, llamadas };
}

const tool = (name: string, args: Record<string, unknown>): Paso => () => ({
  role: 'assistant',
  content: '',
  tool_calls: [{ function: { name, arguments: args } }],
});

const pregunta = tool('hacer_pregunta', {
  pregunta: '¿Qué harías un sábado libre?',
  opcionesRapidas: ['Programar', 'Dibujar', 'Ayudar'],
  esRestriccionPractica: false,
});

const puntuarP01 = tool('puntuar_carreras', { intereses: ['tecnología', 'programar'], preferenciaDuracion: 'corta' });

const recomendar = (overrides: { porQue?: string; slugs?: string[] } = {}) =>
  tool('emitir_recomendaciones', {
    resumenHallazgos: 'Te gusta programar y resolver problemas con lógica.',
    invitacionFamilia: 'Conversen en familia las tres opciones antes de decidir.',
    recomendaciones: (overrides.slugs ?? ['desarrollo-de-software', 'ingenieria-de-sistemas', 'redes-y-computacion-en-la-nube']).map(
      (slug, i) => ({
        slug,
        etiquetaAfinidad: i === 0 ? 'Afinidad muy alta' : 'Alternativa a explorar',
        porQueEncaja: i === 0 && overrides.porQue ? overrides.porQue : 'Conecta con tu gusto por la tecnología.',
      })
    ),
  });

function conversacion(preguntas: number): ChatMessage[] {
  const m: ChatMessage[] = [{ role: 'user', content: 'Hola' }];
  for (let i = 0; i < preguntas; i++) {
    m.push({ role: 'assistant', content: `Pregunta ${i + 1}` }, { role: 'user', content: 'Respuesta' });
  }
  return m;
}

const ultimoTool = (messages: LlmMessage[]) => [...messages].reverse().find((m) => m.role === 'tool');

describe('Fases de discovery (el servidor decide qué herramientas ofrecer)', () => {
  it('pregunta obligatoriamente al inicio y recomienda al final o en resultado directo', () => {
    const req = (n: number, extra: Partial<DiscoveryRequest> = {}): DiscoveryRequest => ({
      mode: 'discovery',
      messages: conversacion(n),
      ...extra,
    });
    expect(faseDiscovery(req(0))).toBe('preguntar');
    expect(faseDiscovery(req(2))).toBe('preguntar');
    expect(faseDiscovery(req(3))).toBe('preguntar'); // falta la restricción práctica
    expect(faseDiscovery(req(3, { activeProfileId: 'P01' }))).toBe('libre');
    expect(faseDiscovery(req(6))).toBe('recomendar');
    expect(faseDiscovery(req(0, { resultadoDirecto: true }))).toBe('recomendar');
  });

  it('al inicio solo ofrece hacer_pregunta y numera la pregunta', async () => {
    const { llm, llamadas } = fakeLlm([pregunta]);
    const res = await agentDiscovery({ mode: 'discovery', messages: conversacion(1) }, llm);
    expect(llamadas[0].tools).toEqual(['hacer_pregunta']);
    expect(res.type === 'pregunta' && res.pregunta.numeroPregunta).toBe(2);
    expect(res.meta).toMatchObject({ source: 'model', toolCalls: ['hacer_pregunta'] });
  });
});

describe('Calidad de las preguntas', () => {
  const restriccion = tool('hacer_pregunta', {
    pregunta: '¿Prefieres estudiar algo corto o una carrera larga? ¿Tu familia puede pagar pensión?',
    opcionesRapidas: ['Algo corto', 'Carrera larga', 'Necesito beca'],
    esRestriccionPractica: true,
  });

  it('sin perfil, exige la restricción práctica desde la 3.ª pregunta', async () => {
    const { llm, llamadas } = fakeLlm([pregunta, restriccion]);
    const res = await agentDiscovery({ mode: 'discovery', messages: conversacion(2) }, llm);
    expect(ultimoTool(llamadas[1].messages)?.content).toContain('debe ser la restricción práctica');
    expect(res.type === 'pregunta' && res.pregunta.esRestriccionPractica).toBe(true);
  });

  it('no deja marcar como restricción una pregunta que no habla de tiempo ni dinero', async () => {
    const trampa = tool('hacer_pregunta', {
      pregunta: '¿Qué te gustaría hacer en un proyecto escolar?',
      opcionesRapidas: ['Programar', 'Dibujar', 'Exponer'],
      esRestriccionPractica: true,
    });
    const { llm, llamadas } = fakeLlm([trampa, restriccion]);
    await agentDiscovery({ mode: 'discovery', messages: conversacion(2) }, llm);
    expect(ultimoTool(llamadas[1].messages)?.content).toContain('no habla de años de estudio');
  });

  it('si el modelo falla en ese turno, el respaldo hace la pregunta de restricción', async () => {
    const { llm } = fakeLlm([]);
    const res = await handleChat({ mode: 'discovery', messages: conversacion(2) }, { provider: 'ollama', llm });
    expect(res.type === 'pregunta' && res.pregunta).toMatchObject({ numeroPregunta: 3, esRestriccionPractica: true });
  });

  it('rechaza una pregunta casi igual a una anterior', async () => {
    const messages: ChatMessage[] = [
      { role: 'user', content: 'Hola' },
      { role: 'assistant', content: '¿Qué harías un sábado libre en tu casa?' },
      { role: 'user', content: 'Programar' },
    ];
    const otra = tool('hacer_pregunta', {
      pregunta: '¿Qué curso del colegio te sale más fácil?',
      opcionesRapidas: ['Matemática', 'Arte', 'Comunicación'],
      esRestriccionPractica: false,
    });
    const { llm, llamadas } = fakeLlm([pregunta, otra]);
    const res = await agentDiscovery({ mode: 'discovery', messages }, llm);
    expect(ultimoTool(llamadas[1].messages)?.content).toContain('Ya preguntaste algo muy parecido');
    expect(res.type === 'pregunta' && res.pregunta.pregunta).toContain('curso');
  });
});

describe('Recomendaciones del agente', () => {
  it('puntúa, recomienda y adjunta las fichas del CSV', async () => {
    const { llm, llamadas } = fakeLlm([puntuarP01, recomendar()]);
    const res = ChatResponseSchema.parse(
      await agentDiscovery({ mode: 'discovery', messages: conversacion(0), activeProfileId: 'P01', resultadoDirecto: true }, llm)
    );
    expect(llamadas[0].tools).not.toContain('hacer_pregunta');
    expect(res.type).toBe('recomendaciones');
    if (res.type !== 'recomendaciones') return;
    expect(res.fichas[0]).toMatchObject({ slug: 'desarrollo-de-software', duracionAnios: 3, pensionMaxSoles: 900 });
    expect(res.meta.toolCalls).toEqual(['puntuar_carreras', 'emitir_recomendaciones']);
  });

  it('exige llamar a puntuar_carreras antes de recomendar', async () => {
    const { llm, llamadas } = fakeLlm([recomendar(), puntuarP01, recomendar()]);
    await agentDiscovery({ mode: 'discovery', messages: conversacion(6), activeProfileId: 'P01' }, llm);
    expect(ultimoTool(llamadas[1].messages)?.content).toContain('Primero llama a puntuar_carreras');
  });

  it('rechaza cifras inventadas y deja que el modelo se corrija', async () => {
    const { llm, llamadas } = fakeLlm([
      puntuarP01,
      recomendar({ porQue: 'Cuesta solo S/ 450 al mes y dura 2 años.' }),
      recomendar(),
    ]);
    const res = await agentDiscovery({ mode: 'discovery', messages: conversacion(6), activeProfileId: 'P01' }, llm);
    expect(res.type).toBe('recomendaciones');
    const error = ultimoTool(llamadas[2].messages)?.content ?? '';
    expect(error).toContain('450');
    expect(error).toContain('no están en las fichas');
  });

  it('acepta cifras copiadas exactas del CSV', async () => {
    const { llm } = fakeLlm([
      puntuarP01,
      recomendar({ porQue: 'Dura 3 años y la pensión, que es lo que se paga por estudiar, va desde S/ 0 hasta S/ 900.' }),
    ]);
    const res = await agentDiscovery({ mode: 'discovery', messages: conversacion(6), activeProfileId: 'P01' }, llm);
    expect(res.type).toBe('recomendaciones');
  });

  it('exige aclarar que la pensión es lo que se paga por estudiar', async () => {
    const { llm, llamadas } = fakeLlm([
      puntuarP01,
      recomendar({ porQue: 'Dura 3 años y la pensión va desde S/ 0 hasta S/ 900.' }),
      recomendar(),
    ]);
    await agentDiscovery({ mode: 'discovery', messages: conversacion(6), activeProfileId: 'P01' }, llm);
    expect(ultimoTool(llamadas[2].messages)?.content).toContain('aclara que es lo que se paga por estudiar');
  });

  it('sin perfil, acepta el presupuesto que dijo el estudiante y no lo deja cambiar por otra cifra', async () => {
    const messages: ChatMessage[] = [
      ...conversacion(5),
      { role: 'assistant', content: '¿Cuánto puede pagar tu familia al mes?' },
      { role: 'user', content: 'Mi familia puede pagar hasta S/ 800 al mes.' },
    ];
    const resumen = (cifra: number) =>
      tool('emitir_recomendaciones', {
        resumenHallazgos: `Te gusta programar y tu familia puede pagar hasta S/ ${cifra} al mes.`,
        invitacionFamilia: 'Conversen en familia las tres opciones antes de decidir.',
        recomendaciones: ['desarrollo-de-software', 'ingenieria-de-sistemas', 'redes-y-computacion-en-la-nube'].map((slug) => ({
          slug,
          etiquetaAfinidad: 'Alternativa a explorar',
          porQueEncaja: 'Conecta con tu gusto por la tecnología.',
        })),
      });
    // S/ 800 (dicho por el estudiante) se acepta a la primera:
    const ok = fakeLlm([puntuarP01, resumen(800)]);
    expect((await agentDiscovery({ mode: 'discovery', messages }, ok.llm)).type).toBe('recomendaciones');
    // S/ 950 (inventada) se rechaza con un mensaje que prohíbe reemplazarla:
    const malo = fakeLlm([puntuarP01, resumen(950), resumen(800)]);
    await agentDiscovery({ mode: 'discovery', messages }, malo.llm);
    expect(ultimoTool(malo.llamadas[2].messages)?.content).toContain('nunca cambies una cifra por otra');
  });

  it('rechaza carreras fuera de las candidatas y slugs repetidos', async () => {
    const { llm, llamadas } = fakeLlm([
      puntuarP01,
      recomendar({ slugs: ['medicina-humana', 'derecho', 'odontologia'] }),
      recomendar({ slugs: ['desarrollo-de-software', 'desarrollo-de-software', 'ingenieria-de-sistemas'] }),
      recomendar(),
    ]);
    await agentDiscovery({ mode: 'discovery', messages: conversacion(6), activeProfileId: 'P01' }, llm);
    expect(ultimoTool(llamadas[2].messages)?.content).toContain('no están entre las candidatas');
    expect(ultimoTool(llamadas[3].messages)?.content).toContain('3 carreras diferentes');
  });

  it('si responde solo texto, le recuerda usar herramientas', async () => {
    const { llm, llamadas } = fakeLlm([() => ({ role: 'assistant', content: 'Hola, ¿qué te gusta?' }), pregunta]);
    await agentDiscovery({ mode: 'discovery', messages: conversacion(0) }, llm);
    expect(llamadas[1].messages.at(-1)?.content).toContain('Responde llamando a una de estas herramientas');
  });
});

describe('career_qa: el modelo no escribe cifras, el código agrega los datos oficiales', () => {
  const qaReq = (content: string, activeCarreraId: CareerQaRequest['activeCarreraId'] = 'C01'): CareerQaRequest => ({
    mode: 'career_qa',
    activeCarreraId,
    messages: [{ role: 'user', content }],
  });
  const textoDe = (res: ChatResponse) => (res.type === 'respuesta_carrera' ? res.respuesta.texto : '');

  it('caso del bug: "S/ 900 a S/ 2,500 para ambas carreras" se rechaza y cada cifra queda con su carrera', async () => {
    const { llm, llamadas } = fakeLlm([
      tool('consultar_ficha_carrera', { slug: 'ingenieria-de-software' }),
      tool('responder_estudiante', {
        texto:
          'Sistemas diseña todo el sistema de una empresa y Software crea aplicaciones. La pensión, que es lo que se paga por estudiar, va entre S/ 900 y S/ 2,500/mes para ambas carreras.',
      }),
      tool('responder_estudiante', {
        texto: 'Sistemas diseña todo el sistema tecnológico de una empresa; Software se enfoca en crear aplicaciones.',
      }),
    ]);
    const res = await agentCareerQa(qaReq('¿Cuál es la diferencia con Ingeniería de Software?'), llm);
    expect(ultimoTool(llamadas[2].messages)?.content).toContain('No escribas cifras');

    const texto = textoDe(res);
    const c01 = fichaById('C01');
    const c03 = fichaBySlug('ingenieria-de-software');
    expect(texto).toContain(lineaDatosOficiales(c01)); // "Ingeniería de Sistemas: 5 años; … Desde S/ 0 … hasta S/ 2,200/mes."
    expect(texto).toContain(lineaDatosOficiales(c03)); // "Ingeniería de Software: 5 años; … Entre S/ 900 y S/ 2,500/mes."
    expect(texto.indexOf(c01.nombre + ':')).toBeLessThan(texto.indexOf(c03.nombre + ':')); // la activa primero
    expect(texto).not.toContain('ambas carreras');
  });

  it('si el modelo insiste con cifras, el código quita esas oraciones y agrega los datos oficiales', async () => {
    const conCifras = tool('responder_estudiante', {
      texto: 'Sí, al terminar puedes trabajar en programación. Son 3 años de estudio y cuesta hasta S/ 950.',
    });
    const { llm, llamadas } = fakeLlm([conCifras, conCifras]);
    const res = await agentCareerQa(qaReq('¿Puedo trabajar al terminar los 3 años?', 'C27'), llm);
    expect(llamadas).toHaveLength(2); // un solo reintento
    expect(textoDe(res)).toBe(
      `Sí, al terminar puedes trabajar en programación. Según la ficha oficial: ${lineaDatosOficiales(fichaById('C27'))}`
    );
    expect(textoDe(res)).not.toContain('950');
  });

  it('la autocorrección conserva la información cuando solo sobra la frase de duración', () => {
    expect(
      quitarOracionesConCifras('Sí, al terminar los 3 años puedes trabajar en programación o soporte. Cuesta hasta S/ 900.')
    ).toBe('Sí, al terminar la carrera puedes trabajar en programación o soporte.');
    expect(quitarOracionesConCifras('En 3 años puedes trabajar en administración de redes y soporte en la nube.')).toBe(
      'Puedes trabajar en administración de redes y soporte en la nube.'
    );
    expect(quitarOracionesConCifras('La pensión va desde S/ 0 hasta S/ 900. Es práctica.')).toBe('Es práctica.');
  });

  it('rechaza cifras escritas con palabras ("cinco años")', async () => {
    const { llm, llamadas } = fakeLlm([
      tool('responder_estudiante', { texto: 'Ambas duran cinco años y se parecen mucho.' }),
      tool('responder_estudiante', { texto: 'Ambas son universitarias y se parecen mucho.' }),
    ]);
    await agentCareerQa(qaReq('¿Se parecen?'), llm);
    expect(ultimoTool(llamadas[1].messages)?.content).toContain('No escribas cifras');
  });

  it('en una pregunta de duración agrega los datos de la carrera activa', async () => {
    const { llm } = fakeLlm([tool('responder_estudiante', { texto: 'Es una carrera universitaria larga.' })]);
    const texto = textoDe(await agentCareerQa(qaReq('¿Cuánto dura?', 'C27'), llm));
    expect(texto).toBe(`Es una carrera universitaria larga. Según la ficha oficial: ${lineaDatosOficiales(fichaById('C27'))}`);
  });

  it('si la pregunta no es de costo ni duración y no hay comparación, no agrega nada', async () => {
    const { llm } = fakeLlm([tool('responder_estudiante', { texto: 'Vas a llevar lógica de programación y pruebas de software.' })]);
    const texto = textoDe(await agentCareerQa(qaReq('¿Qué cursos voy a llevar?', 'C27'), llm));
    expect(texto).toBe('Vas a llevar lógica de programación y pruebas de software.');
  });

  it('con muchas carreras consultadas respeta el largo máximo del contrato', async () => {
    const { llm } = fakeLlm([
      tool('consultar_ficha_carrera', { slug: 'enfermeria' }),
      tool('consultar_ficha_carrera', { slug: 'enfermeria-tecnica' }),
      tool('consultar_ficha_carrera', { slug: 'nutricion-y-dietetica' }),
      tool('consultar_ficha_carrera', { slug: 'odontologia' }),
      tool('responder_estudiante', { texto: 'Hay opciones de salud más cortas que Medicina. '.repeat(7).trim() }),
    ]);
    const res = ChatResponseSchema.parse(await agentCareerQa(qaReq('¿Qué otras carreras de salud duran menos?', 'C11'), llm));
    expect(textoDe(res).length).toBeLessThanOrEqual(700);
    expect(textoDe(res)).toContain(lineaDatosOficiales(fichaById('C11')));
  });
});

describe('Respaldo cuando el modelo falla', () => {
  it('si el modelo no responde, contesta el respaldo con source=fallback', async () => {
    const { llm } = fakeLlm([]); // lanza "guion agotado"
    const res = await handleChat(
      { mode: 'discovery', messages: conversacion(0), activeProfileId: 'P01', resultadoDirecto: true },
      { provider: 'ollama', llm }
    );
    expect(ChatResponseSchema.parse(res).meta).toMatchObject({ source: 'fallback', fallbackReason: 'guion agotado' });
    expect(res.type).toBe('recomendaciones');
  });

  it('si el modelo se pasa de pasos sin terminar, también usa el respaldo', async () => {
    const texto: Paso = () => ({ role: 'assistant', content: '...' });
    const { llm } = fakeLlm(Array(10).fill(texto));
    const res = await handleChat(
      { mode: 'career_qa', activeCarreraId: 'C05', messages: [{ role: 'user', content: '¿Cuánto dura?' }] },
      { provider: 'ollama', llm }
    );
    expect(res.meta.source).toBe('fallback');
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toContain('5 años');
  });
});
