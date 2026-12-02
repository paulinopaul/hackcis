import { describe, expect, it } from 'vitest';
import { getCarreraBySlug } from '@/data/carreras';
import { agentDiscovery } from './agent-service';
import { recomendacionDeterminista } from './fallback-service';
import type { LlmClient, LlmMessage, LlmToolDefinition } from './llm';
import { MOCK_PREGUNTAS } from './mock-service';
import { riasecEnTexto, riasecPorcentajes, senalesDesdeConversacion } from './senales';

function scriptedLlm(responses: Array<{ name: string; args: Record<string, unknown> }>) {
  const calls: Array<{ messages: LlmMessage[]; tools: string[] }> = [];
  let idx = 0;
  const llm: LlmClient = {
    model: 'fake-riasec',
    async chat(messages, tools: LlmToolDefinition[]) {
      calls.push({ messages: [...messages], tools: tools.map((t) => t.function.name) });
      const next = responses[idx++];
      if (!next) throw new Error('sin pasos');
      return {
        role: 'assistant',
        content: '',
        tool_calls: [{ function: { name: next.name, arguments: next.args } }],
      };
    },
  };
  return { llm, calls };
}

describe('Marco RIASEC + Autoeficacia sin sesgo a programación', () => {
  it('mantiene dilemas situacionales libres de sesgo tech y cubre las 6 dimensiones', () => {
    const situacionales = MOCK_PREGUNTAS.filter((p) => !p.esRestriccionPractica);
    expect(situacionales).toHaveLength(5);
    expect(MOCK_PREGUNTAS.filter((p) => p.esRestriccionPractica)).toHaveLength(1);

    const textoTodo = situacionales.flatMap((p) => [p.pregunta, ...p.opcionesRapidas]).join(' ');
    expect(textoTodo).not.toMatch(/programar|videojuego|software|compu/i);

    const cobertura = riasecEnTexto(textoTodo);
    for (const code of ['R', 'I', 'A', 'S', 'E', 'C'] as const) {
      expect(cobertura[code], `dimensión ${code}`).toBeGreaterThanOrEqual(1);
    }
  });

  it('recomienda carreras sociales/creativas (fuera de programación) cuando el estudiante responde S + A', () => {
    const rec = recomendacionDeterminista([
      { role: 'user', content: 'Hola, quiero descubrir qué estudiar.' },
      { role: 'assistant', content: MOCK_PREGUNTAS[0].pregunta },
      { role: 'user', content: 'Calmo al grupo y ayudo' },
      { role: 'assistant', content: MOCK_PREGUNTAS[1].pregunta },
      { role: 'user', content: 'Diseñar afiches, fotos o video' },
      { role: 'assistant', content: MOCK_PREGUNTAS[3].pregunta },
      { role: 'user', content: 'Dibujar, editar o contar ideas' },
      { role: 'assistant', content: MOCK_PREGUNTAS[4].pregunta },
      { role: 'user', content: 'Acompañando pacientes o personas' },
      { role: 'assistant', content: MOCK_PREGUNTAS[5].pregunta },
      { role: 'user', content: 'Carrera larga (5+ años)' },
    ]);

    const slugs = rec.recomendaciones.map((r) => r.slug);
    for (const slug of slugs) {
      expect(slug).not.toMatch(/software|sistemas|ciberseguridad|nube/);
      const career = getCarreraBySlug(slug)!;
      expect(['Salud', 'Sociales y comunicación', 'Arte y diseño', 'Servicios']).toContain(career.area);
    }
  });

  it('recomienda rutas prácticas/mecánicas para perfil R + técnica corta', () => {
    const rec = recomendacionDeterminista([
      { role: 'user', content: 'Desarmo y pruebo repararlo' },
      { role: 'user', content: 'Campo, obra o taller práctico' },
      { role: 'user', content: 'Corta (3 años) para trabajar pronto' },
    ]);
    const areas = rec.recomendaciones.map((r) => getCarreraBySlug(r.slug)!.area);
    expect(areas.some((a) => a === 'Industria' || a === 'Ingeniería')).toBe(true);
    expect(rec.recomendaciones[0].slug).not.toMatch(/software|contabilidad|psicologia/);
  });

  it('calcula porcentajes RIASEC en tiempo real y preserva señales situacionales', () => {
    const msgs = [
      { role: 'user' as const, content: 'Organizo el cronograma y tareas' },
      { role: 'user' as const, content: 'Coordinar equipo y convocar gente' },
    ];
    const pct = riasecPorcentajes(msgs);
    expect(pct.C).toBeGreaterThan(0);
    expect(pct.E).toBeGreaterThan(0);
    expect(pct.R).toBe(0);

    const signals = senalesDesdeConversacion(msgs);
    expect(signals.riasec?.C).toBeGreaterThan(0);
    expect(signals.riasec?.E).toBeGreaterThan(0);
  });

  it('rechaza en el agente dilemas sesgados hacia programación cuando el usuario no lo pidió', async () => {
    const { llm, calls } = scriptedLlm([
      {
        name: 'hacer_pregunta',
        args: {
          pregunta: '¿Un sábado libre prefieres programar videojuegos o usar la computadora?',
          opcionesRapidas: ['Programar apps', 'Crear videojuegos', 'Arreglar la compu'],
          esRestriccionPractica: false,
        },
      },
      {
        name: 'hacer_pregunta',
        args: {
          pregunta: 'El colegio arma una feria en el patio. ¿Qué rol eliges?',
          opcionesRapidas: ['Armar módulos', 'Diseñar afiches', 'Orientar familias', 'Coordinar equipo'],
          esRestriccionPractica: false,
        },
      },
    ]);

    const res = await agentDiscovery(
      {
        mode: 'discovery',
        messages: [
          { role: 'user', content: 'Hola, quiero descubrir qué estudiar.' },
          { role: 'assistant', content: MOCK_PREGUNTAS[0].pregunta },
          { role: 'user', content: 'Calmo al grupo y ayudo' },
        ],
      },
      llm
    );

    expect(calls[1].messages.find((m) => m.role === 'tool')?.content).toContain('No sesgues el dilema hacia programación');
    expect(res.type === 'pregunta' && res.pregunta.pregunta).toContain('feria');
  });
});
