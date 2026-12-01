import { describe, expect, it } from 'vitest';
import { agentCareerQa, agentDiscovery, faseDiscovery } from './agent-service';
import type { LlmClient, LlmMessage, LlmToolDefinition } from './llm';
import { ChatResponseSchema, type ChatMessage, type DiscoveryRequest } from './schemas';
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

describe('career_qa', () => {
  it('permite cifras de otra carrera solo después de consultar su ficha', async () => {
    const respuesta = tool('responder_estudiante', {
      texto: 'Ingeniería de Sistemas dura 5 años y Desarrollo de Software dura 3 años.',
    });
    const { llm, llamadas } = fakeLlm([respuesta, tool('consultar_ficha_carrera', { slug: 'desarrollo-de-software' }), respuesta]);
    const res = await agentCareerQa(
      { mode: 'career_qa', activeCarreraId: 'C01', messages: [{ role: 'user', content: '¿Y Desarrollo de Software?' }] },
      llm
    );
    expect(ultimoTool(llamadas[1].messages)?.content).toContain('3');
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toContain('3 años');
    expect(res.meta.toolCalls).toEqual(['responder_estudiante', 'consultar_ficha_carrera', 'responder_estudiante']);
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
