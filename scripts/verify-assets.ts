import fs from 'node:fs';
import path from 'node:path';
import { CARRERAS } from '../src/data/carreras';

const MAX_WEBP_BYTES = 150 * 1024; // 150 KB
const REQUIRED_WEBP = [
  'card.webp',
  'escena-dia.webp',
  'escena-estudio.webp',
  'escena-familia.webp',
] as const;
const REQUIRED_MP3 = ['audio-resumen.mp3', 'audio-dia.mp3'] as const;

interface AuditIssue {
  carreraId: string;
  slug: string;
  file: string;
  reason: string;
}

function main() {
  const allowIncomplete = process.argv.includes('--report-only');
  const rootAssetsDir = path.join(process.cwd(), 'public', 'assets', 'carreras');
  const issues: AuditIssue[] = [];
  let validFiles = 0;
  const totalExpected = CARRERAS.length * (REQUIRED_WEBP.length + REQUIRED_MP3.length);

  for (const carrera of CARRERAS) {
    const dir = path.join(rootAssetsDir, carrera.slug);
    if (!fs.existsSync(dir)) {
      issues.push({
        carreraId: carrera.id,
        slug: carrera.slug,
        file: '(carpeta)',
        reason: 'No existe el directorio',
      });
      continue;
    }

    for (const file of REQUIRED_WEBP) {
      const fullPath = path.join(dir, file);
      if (!fs.existsSync(fullPath)) {
        issues.push({ carreraId: carrera.id, slug: carrera.slug, file, reason: 'Falta archivo' });
        continue;
      }
      const stat = fs.statSync(fullPath);
      if (stat.size === 0) {
        issues.push({ carreraId: carrera.id, slug: carrera.slug, file, reason: 'Archivo vacío (0 B)' });
      } else if (stat.size > MAX_WEBP_BYTES) {
        issues.push({
          carreraId: carrera.id,
          slug: carrera.slug,
          file,
          reason: `Excede 150 KB (${(stat.size / 1024).toFixed(1)} KB)`,
        });
      } else {
        validFiles += 1;
      }
    }

    for (const file of REQUIRED_MP3) {
      const fullPath = path.join(dir, file);
      if (!fs.existsSync(fullPath)) {
        issues.push({ carreraId: carrera.id, slug: carrera.slug, file, reason: 'Falta archivo' });
        continue;
      }
      const stat = fs.statSync(fullPath);
      if (stat.size === 0) {
        issues.push({ carreraId: carrera.id, slug: carrera.slug, file, reason: 'Audio vacío (0 B)' });
      } else {
        validFiles += 1;
      }
    }
  }

  console.log(`Auditoría Worky Assets: ${validFiles}/${totalExpected} archivos válidos.`);
  if (issues.length > 0) {
    console.log(`Incidencias detectadas (${issues.length}):`);
    for (const issue of issues.slice(0, 25)) {
      console.log(`  - [${issue.carreraId}] ${issue.slug}/${issue.file}: ${issue.reason}`);
    }
    if (issues.length > 25) {
      console.log(`  ... y ${issues.length - 25} incidencias adicionales.`);
    }
    if (!allowIncomplete) {
      process.exitCode = 1;
    }
  }
}

main();
