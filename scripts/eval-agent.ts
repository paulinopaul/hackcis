/**
 * Evalúa el agente con los 10 perfiles ficticios contra el modelo local.
 *
 *   npx tsx scripts/eval-agent.ts            → P01..P10 (con perfil) + P01 sin perfil
 *   npx tsx scripts/eval-agent.ts P01 P06    → solo esos perfiles
 *
 * Simula al estudiante: en cada pregunta elige la opción rápida que más se
 * parece a sus intereses; en la restricción práctica responde con su
 * preferencia y presupuesto. Mide la latencia de cada turno y escribe
 * docs/evaluacion-agente.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CARRERAS_BY_ID } from '../src/data/carreras';
import { PERFILES } from '../src/data/perfiles';
import type { PerfilEstudiante } from '../src/domain/vocational/types';
import { ChatResponseSchema, type ChatMessage, type ChatResponse } from '../src/ai/schemas';
import { getAiStatus, handleChat } from '../src/ai/worky-service';

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function responder(perfil: PerfilEstudiante, res: Extract<ChatResponse, { type: 'pregunta' }>): string {
  const p = res.pregunta;
  if (p.esRestriccionPractica) {
    return `${perfil.preferencia}. Mi familia puede pagar hasta S/ ${perfil.presupuestoMensualSoles} al mes.`;
  }
  const palabras = normalizar([...perfil.intereses, ...perfil.fortalezas].join(' '))
    .split(/\W+/)
    .filter((w) => w.length >= 4);
  const puntaje = (op: string) => palabras.filter((w) => normalizar(op).includes(w.slice(0, 5))).length;
  const mejor = [...p.opcionesRapidas].sort((a, b) => puntaje(b) - puntaje(a))[0];
  // Si ninguna opción se parece, escribe libremente como lo haría un estudiante real.
  return puntaje(mejor) > 0 ? mejor : `Ninguna mucho. A mí me gusta ${perfil.intereses.join(', ')}.`;
}

interface Turno {
  ms: number;
  type: string;
  source: string;
  tools: string;
  detalle: string;
}

async function conversar(perfil: PerfilEstudiante, conPerfil: boolean) {
  const messages: ChatMessage[] = [{ role: 'user', content: 'Hola, no sé qué estudiar.' }];
  const turnos: Turno[] = [];
  for (let i = 0; i < 8; i++) {
    const t0 = performance.now();
    const res = ChatResponseSchema.parse(
      await handleChat({ mode: 'discovery', messages, activeProfileId: conPerfil ? perfil.id : undefined })
    );
    const ms = Math.round(performance.now() - t0);
    const base = { ms, type: res.type, source: res.meta.source, tools: res.meta.toolCalls.join(' → ') };
    if (res.type === 'pregunta') {
      const respuesta = responder(perfil, res);
      turnos.push({ ...base, detalle: `P${res.pregunta.numeroPregunta}: ${res.pregunta.pregunta} → «${respuesta}»` });
      messages.push({ role: 'assistant', content: res.pregunta.pregunta }, { role: 'user', content: respuesta });
      continue;
    }
    if (res.type === 'recomendaciones') {
      turnos.push({
        ...base,
        detalle: res.recomendaciones.recomendaciones
          .map((r) => `${r.slug} (${r.etiquetaAfinidad}): ${r.porQueEncaja}`)
          .join('<br>'),
      });
      return { turnos, final: res };
    }
  }
  return { turnos, final: undefined };
}

async function main() {
  const filtro = process.argv.slice(2);
  const status = await getAiStatus({ warmup: true });
  console.log('Estado IA:', status);

  const perfiles = PERFILES.filter((p) => filtro.length === 0 || filtro.includes(p.id));
  const casos: { nombre: string; perfil: PerfilEstudiante; conPerfil: boolean }[] = [
    ...perfiles.map((p) => ({ nombre: p.id, perfil: p, conPerfil: true })),
    ...(filtro.length === 0 ? [{ nombre: 'P01 sin perfil', perfil: PERFILES[0], conPerfil: false }] : []),
  ];

  const lineas: string[] = [
    '# Evaluación del agente Worky',
    '',
    `Generado: ${new Date().toISOString()} · Modelo: \`${status.model}\` · Proveedor: \`${status.provider}\``,
    '',
    'Conversación simulada: el "estudiante" elige la opción rápida más cercana a sus intereses y, en la restricción práctica, responde con su preferencia y presupuesto del CSV de perfiles.',
    '',
  ];
  const resumen: string[] = [
    '| Caso | Preguntas | Turnos del modelo | Respaldo | Latencia media pregunta | Latencia recomendación | Recomendaciones |',
    '|---|---|---|---|---|---|---|',
  ];
  const latPreg: number[] = [];
  const latRec: number[] = [];

  for (const caso of casos) {
    process.stdout.write(`\n${caso.nombre}… `);
    const { turnos, final } = await conversar(caso.perfil, caso.conPerfil);
    const preguntas = turnos.filter((t) => t.type === 'pregunta');
    const rec = turnos.find((t) => t.type === 'recomendaciones');
    preguntas.filter((t) => t.source === 'model').forEach((t) => latPreg.push(t.ms));
    if (rec?.source === 'model') latRec.push(rec.ms);
    const media = preguntas.length ? Math.round(preguntas.reduce((a, t) => a + t.ms, 0) / preguntas.length) : 0;
    const nombres = final?.fichas.map((f) => f.nombre).join(', ') ?? '—';
    resumen.push(
      `| ${caso.nombre} | ${preguntas.length} | ${turnos.filter((t) => t.source === 'model').length}/${turnos.length} | ${turnos.filter((t) => t.source !== 'model').length} | ${media} ms | ${rec?.ms ?? '—'} ms | ${nombres} |`
    );
    lineas.push(`## ${caso.nombre}`, '', '| ms | tipo | fuente | herramientas | detalle |', '|---|---|---|---|---|');
    for (const t of turnos) lineas.push(`| ${t.ms} | ${t.type} | ${t.source} | ${t.tools} | ${t.detalle.replace(/\|/g, '/')} |`);
    lineas.push('');
    process.stdout.write(`${turnos.length} turnos, final: ${nombres}`);
  }

  // Mini-chat: las 2 preguntas sugeridas de 5 carreras.
  const qa: string[] = ['## Mini-chat (career_qa)', '', '| ms | fuente | herramientas | pregunta | respuesta |', '|---|---|---|---|---|'];
  const latQa: number[] = [];
  for (const id of ['C01', 'C11', 'C27', 'C32', 'C37'] as const) {
    for (const pregunta of CARRERAS_BY_ID[id].preguntasSugeridasMiniChat) {
      const t0 = performance.now();
      const res = await handleChat({ mode: 'career_qa', activeCarreraId: id, messages: [{ role: 'user', content: pregunta }] });
      const ms = Math.round(performance.now() - t0);
      if (res.meta.source === 'model') latQa.push(ms);
      const texto = res.type === 'respuesta_carrera' ? res.respuesta.texto : '';
      qa.push(`| ${ms} | ${res.meta.source} | ${res.meta.toolCalls.join(' → ')} | ${id}: ${pregunta} | ${texto.replace(/\|/g, '/')} |`);
    }
  }

  const stats = (xs: number[]) => {
    if (xs.length === 0) return 'sin datos';
    const s = [...xs].sort((a, b) => a - b);
    return `mediana ${s[Math.floor(s.length / 2)]} ms · p90 ${s[Math.floor(s.length * 0.9)]} ms · máx ${s.at(-1)} ms (n=${s.length})`;
  };
  const cabecera = [
    '## Resumen',
    '',
    `- Pregunta (discovery): ${stats(latPreg)}`,
    `- Recomendación final: ${stats(latRec)}`,
    `- Mini-chat (career_qa): ${stats(latQa)}`,
    '',
    ...resumen,
    '',
  ];
  lineas.splice(6, 0, ...cabecera);
  lineas.push(...qa, '');

  const out = path.join(process.cwd(), 'docs', 'evaluacion-agente.md');
  fs.writeFileSync(out, lineas.join('\n'), 'utf8');
  console.log(`\n\n${cabecera.slice(2, 5).join('\n')}\nInforme: ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
