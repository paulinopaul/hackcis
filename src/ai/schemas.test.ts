import { describe, expect, it } from 'vitest';
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { fichaById } from './fichas';
import { MOCK_PREGUNTAS, MOCK_RECOMENDACIONES, mockCareerQa, mockDiscovery } from './mock-service';
import {
  ChatRequestSchema,
  ChatResponseSchema,
  EmitirRecomendacionesSchema,
  MAX_PREGUNTAS_DISCOVERY,
  PresentarPreguntaSchema,
  type ChatMessage,
} from './schemas';

const hola: ChatMessage[] = [{ role: 'user', content: 'Hola' }];

describe('Contrato de petición', () => {
  it('acepta discovery y career_qa válidos', () => {
    expect(ChatRequestSchema.safeParse({ mode: 'discovery', messages: hola }).success).toBe(true);
    expect(
      ChatRequestSchema.safeParse({ mode: 'discovery', messages: hola, activeProfileId: 'P10' }).success
    ).toBe(true);
    expect(
      ChatRequestSchema.safeParse({ mode: 'career_qa', activeCarreraId: 'C40', messages: hola }).success
    ).toBe(true);
  });

  it('rechaza modo, carrera, perfil o mensajes inválidos', () => {
    expect(ChatRequestSchema.safeParse({ mode: 'otro', messages: hola }).success).toBe(false);
    expect(
      ChatRequestSchema.safeParse({ mode: 'career_qa', activeCarreraId: 'C41', messages: hola }).success
    ).toBe(false);
    expect(
      ChatRequestSchema.safeParse({ mode: 'discovery', messages: hola, activeProfileId: 'P11' }).success
    ).toBe(false);
    expect(ChatRequestSchema.safeParse({ mode: 'discovery', messages: [] }).success).toBe(false);
    expect(
      ChatRequestSchema.safeParse({ mode: 'discovery', messages: [{ role: 'system', content: 'x' }] }).success
    ).toBe(false);
  });
});

describe('Contrato de salidas del agente', () => {
  it('exige 3 carreras distintas con slugs del CSV', () => {
    const repetidas = {
      ...MOCK_RECOMENDACIONES,
      recomendaciones: [
        MOCK_RECOMENDACIONES.recomendaciones[0],
        MOCK_RECOMENDACIONES.recomendaciones[0],
        MOCK_RECOMENDACIONES.recomendaciones[1],
      ],
    };
    expect(EmitirRecomendacionesSchema.safeParse(repetidas).success).toBe(false);

    const inventada = {
      ...MOCK_RECOMENDACIONES,
      recomendaciones: [
        { ...MOCK_RECOMENDACIONES.recomendaciones[0], slug: 'astronauta' },
        MOCK_RECOMENDACIONES.recomendaciones[1],
        MOCK_RECOMENDACIONES.recomendaciones[2],
      ],
    };
    expect(EmitirRecomendacionesSchema.safeParse(inventada).success).toBe(false);
  });

  it('las preguntas fijas cumplen el esquema y la última es la restricción práctica', () => {
    expect(MOCK_PREGUNTAS).toHaveLength(MAX_PREGUNTAS_DISCOVERY);
    for (const p of MOCK_PREGUNTAS) expect(PresentarPreguntaSchema.parse(p)).toEqual(p);
    expect(MOCK_PREGUNTAS.at(-1)?.esRestriccionPractica).toBe(true);
  });
});

describe('Fichas desde el CSV', () => {
  it('copian exactamente duración, pensión, requisitos y salidas del CSV', () => {
    for (const base of CARRERAS_BASE) {
      const ficha = fichaById(base.id);
      expect(ficha.duracionAnios).toBe(base.duracionAnios);
      expect(ficha.pensionMinSoles).toBe(base.pensionMinSoles);
      expect(ficha.pensionMaxSoles).toBe(base.pensionMaxSoles);
      expect(ficha.requisitos).toEqual(base.requisitos);
      expect(ficha.salidasLaborales).toEqual(base.salidasLaborales);
    }
  });
});

describe('Respuestas fijas (mock)', () => {
  it('discovery hace 6 preguntas y luego recomienda', () => {
    const messages: ChatMessage[] = [...hola];
    for (let n = 1; n <= MAX_PREGUNTAS_DISCOVERY; n++) {
      const res = ChatResponseSchema.parse(mockDiscovery({ mode: 'discovery', messages }));
      expect(res.type).toBe('pregunta');
      if (res.type !== 'pregunta') return;
      expect(res.pregunta.numeroPregunta).toBe(n);
      messages.push({ role: 'assistant', content: res.pregunta.pregunta });
      messages.push({ role: 'user', content: res.pregunta.opcionesRapidas[0] });
    }
    const final = ChatResponseSchema.parse(mockDiscovery({ mode: 'discovery', messages }));
    expect(final.type).toBe('recomendaciones');
  });

  it('resultadoDirecto recomienda de inmediato con fichas en el mismo orden', () => {
    const res = ChatResponseSchema.parse(
      mockDiscovery({ mode: 'discovery', messages: hola, resultadoDirecto: true })
    );
    expect(res.type).toBe('recomendaciones');
    if (res.type !== 'recomendaciones') return;
    expect(res.fichas.map((f) => f.slug)).toEqual(res.recomendaciones.recomendaciones.map((r) => r.slug));
  });

  it('career_qa responde con la ficha de la carrera activa', () => {
    const res = ChatResponseSchema.parse(
      mockCareerQa({ mode: 'career_qa', activeCarreraId: 'C27', messages: hola })
    );
    expect(res.type).toBe('respuesta_carrera');
    if (res.type !== 'respuesta_carrera') return;
    expect(res.ficha.slug).toBe('desarrollo-de-software');
    expect(res.respuesta.texto).toContain('3 años');
  });
});
