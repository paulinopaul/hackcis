import fs from 'node:fs';
import path from 'node:path';
import { CARRERAS } from '../src/data/carreras';
import type { Carrera } from '../src/domain/vocational/types';

const LOCKED_PAPERCRAFT_CORE =
  'Handcrafted 3D layered papercraft diorama made of matte textured cardstock and cut paper, crisp layered paper edges with tangible thickness, subtle paper grain, soft overhead cenital warm studio lighting from top-left casting gentle depth shadows between paper planes, clean composition, 16:9 widescreen aspect ratio, strictly NO text, NO letters, NO numbers, NO watermarks.';

function buildScenePrompts(carrera: Carrera) {
  const motifs = carrera.visualTheme.paperMotifs.join(', ');
  const header = `${LOCKED_PAPERCRAFT_CORE} Color palette & atmosphere: ${carrera.visualTheme.promptAtmosphere}. Signature paper-cut props: ${motifs}.`;

  return {
    card: `${header} Scene (card.webp): Iconic centered isometric diorama featuring the three signature paper-cut props arranged harmoniously over a soft colored paper backdrop representing ${carrera.nombre}.`,
    dia: `${header} Scene (escena-dia.webp): Everyday workplace diorama showing a friendly stylized paper-cut young professional in Peru actively working in ${carrera.nombre}, surrounded by ${motifs}.`,
    estudio: `${header} Scene (escena-estudio.webp): Cozy study desk or hands-on workshop diorama showing simplified learning tools, notebooks, and practical projects representing what you study in ${carrera.nombre} (${carrera.cursosRelacionados.join(', ')}).`,
    familia: `${header} Scene (escena-familia.webp): Warm aspirational diorama showing real career outcomes (${carrera.salidasLaborales.join(', ')}) and community impact in layered paper craft.`,
  };
}

function getBlockNumber(id: string): number {
  const num = Number(id.slice(1));
  if (num <= 10) return 1;
  if (num <= 20) return 2;
  if (num <= 30) return 3;
  return 4;
}

function main() {
  const lines: string[] = [
    '# Guía Cerrada de Producción Visual y Voz SOL (160 WebP + 80 MP3)',
    '',
    '> Archivo generado automáticamente por `scripts/build-prompts.ts`.',
    '> **Reglas técnicas bloqueadas:** 16:9 (`1280x720`), formato `.webp`, peso `<= 150 KB` por imagen, cero texto incrustado. Audios `.mp3` en SOL de máximo `20 segundos` (~45–55 palabras).',
    '',
  ];

  for (const bloque of [1, 2, 3, 4]) {
    const subset = CARRERAS.filter((c) => getBlockNumber(c.id) === bloque);
    lines.push(`## Bloque ${bloque} (${subset[0]?.id} – ${subset[subset.length - 1]?.id})`, '');

    for (const carrera of subset) {
      const prompts = buildScenePrompts(carrera);
      lines.push(
        `### ${carrera.id} — ${carrera.nombre} (\`/public/assets/carreras/${carrera.slug}/\`)`,
        `- **Preset y paleta:** \`${carrera.visualTheme.preset}\` | Canvas \`${carrera.visualTheme.canvasBg}\` | Acento \`${carrera.visualTheme.accent}\``,
        `- **Motivos papercraft:** ${carrera.visualTheme.paperMotifs.join(' · ')}`,
        `- **\`card.webp\`:** \`${prompts.card}\``,
        `- **\`escena-dia.webp\`:** \`${prompts.dia}\``,
        `- **\`escena-estudio.webp\`:** \`${prompts.estudio}\``,
        `- **\`escena-familia.webp\`:** \`${prompts.familia}\``,
        `- **Guion \`audio-resumen.mp3\`:** "${carrera.guionResumenSol}"`,
        `- **Guion \`audio-dia.mp3\`:** "${carrera.guionDiaSol}"`,
        ''
      );
    }
  }

  const outDir = path.join(process.cwd(), 'docs');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'guia-produccion-assets.md');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log(`Generated ${outPath} with prompts and SOL scripts for ${CARRERAS.length} carreras.`);
}

main();
