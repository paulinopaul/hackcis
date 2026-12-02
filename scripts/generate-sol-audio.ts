/**
 * Genera los audios de narración con BuildSOL para las carreras que aparecen
 * en las recomendaciones de los perfiles ficticios P01–P10.
 *
 *   npx tsx scripts/generate-sol-audio.ts
 *   npx tsx scripts/generate-sol-audio.ts --dry-run
 *   npx tsx scripts/generate-sol-audio.ts --ids=C01,C28 --force
 *   npx tsx scripts/generate-sol-audio.ts --profiles=P01,P06
 *
 * La clave se lee de SOL_API_KEY o del archivo ./SOL_API_KEY. Nunca se imprime.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fallbackDiscovery } from '../src/ai/fallback-service';
import { CARRERAS_BY_ID } from '../src/data/carreras';
import { PERFILES } from '../src/data/perfiles';
import type { CarreraId } from '../src/domain/vocational/types';

const API_BASE = 'https://api.buildsol.ai';
const MIN_MP3_BYTES = 1000;
const MAX_CHARS = 3000;
const REQUEST_DELAY_MS = 600;

interface Options {
  ids: CarreraId[];
  force: boolean;
  dryRun: boolean;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseOptions(argv: string[]): Options {
  const byId = argv.find((arg) => arg.startsWith('--ids='))?.slice('--ids='.length);
  const byProfile = argv.find((arg) => arg.startsWith('--profiles='))?.slice('--profiles='.length);
  const force = argv.includes('--force');
  const dryRun = argv.includes('--dry-run');

  if (argv.includes('--help') || argv.includes('-h')) {
    console.log('Uso: tsx scripts/generate-sol-audio.ts [--ids=C01,C02] [--profiles=P01,P02] [--force] [--dry-run]');
    process.exit(0);
  }

  let ids: CarreraId[];
  if (byId) {
    ids = parseList(byId).map((id) => {
      const careerId = id.toUpperCase() as CarreraId;
      if (!CARRERAS_BY_ID[careerId]) throw new Error(`Carrera desconocida en --ids: ${id}`);
      return careerId;
    });
  } else {
    const profileIds = byProfile ? parseList(byProfile) : PERFILES.map((profile) => profile.id);
    const unknown = profileIds.filter((id) => !PERFILES.some((profile) => profile.id === id));
    if (unknown.length > 0) throw new Error(`Perfil desconocido en --profiles: ${unknown.join(', ')}`);

    const unique = new Set<CarreraId>();
    for (const profileId of profileIds) {
      const result = fallbackDiscovery(
        {
          mode: 'discovery',
          messages: [{ role: 'user', content: 'Hola' }],
          activeProfileId: profileId,
          resultadoDirecto: true,
        },
        'generate:audio:sol'
      );
      if (result.type !== 'recomendaciones') {
        throw new Error(`El respaldo no devolvió recomendaciones para ${profileId}`);
      }
      for (const ficha of result.fichas) unique.add(ficha.id);
    }
    ids = [...unique];
  }

  return {
    ids: [...new Set(ids)].sort(),
    force,
    dryRun,
  };
}

function loadApiKey(): string {
  const fromEnv = process.env.SOL_API_KEY?.trim();
  if (fromEnv) return fromEnv;

  const keyPath = path.join(process.cwd(), 'SOL_API_KEY');
  if (!fs.existsSync(keyPath)) {
    throw new Error('Falta SOL_API_KEY: defínela en el entorno o crea ./SOL_API_KEY.');
  }
  const key = fs.readFileSync(keyPath, 'utf8').trim();
  if (!key) throw new Error('./SOL_API_KEY está vacío.');
  return key;
}

function isMp3(buffer: Buffer): boolean {
  if (buffer.length < MIN_MP3_BYTES) return false;
  if (buffer.subarray(0, 3).toString('ascii') === 'ID3') return true;
  return buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
}

async function apiFetch(apiKey: string, pathname: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${API_BASE}${pathname}`, {
    ...init,
    headers: {
      authorization: `Bearer ${apiKey}`,
      ...(init.headers ?? {}),
    },
  });
}

async function remainingCharacters(apiKey: string): Promise<number | null> {
  try {
    const response = await apiFetch(apiKey, '/v1/balance');
    if (!response.ok) return null;
    const body = (await response.json()) as { characters_remaining?: number };
    return typeof body.characters_remaining === 'number' ? body.characters_remaining : null;
  } catch {
    return null;
  }
}

async function synthesize(apiKey: string, text: string): Promise<Buffer> {
  if (text.length > MAX_CHARS) {
    throw new Error(`El texto supera ${MAX_CHARS} caracteres (${text.length}).`);
  }
  const voiceId = process.env.SOL_VOICE_ID?.trim();
  const body = {
    text,
    speed: 1.0,
    output_format: 'mp3',
    ...(voiceId ? { voice_id: voiceId } : {}),
  };

  let lastError = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await apiFetch(apiKey, '/v1/text-to-speech', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const buffer = Buffer.from(await response.arrayBuffer());
      if (!isMp3(buffer)) {
        throw new Error(`BuildSOL devolvió un MP3 inválido (${buffer.length} bytes).`);
      }
      return buffer;
    }

    const errorBody = await response.text();
    lastError = `HTTP ${response.status}: ${errorBody.slice(0, 300)}`;
    if (response.status === 402) {
      throw new Error(`Sin caracteres disponibles en BuildSOL. ${lastError}`);
    }
    if (response.status === 429 || response.status === 502 || response.status === 503) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2000 * attempt);
      continue;
    }
    throw new Error(`BuildSOL respondió ${lastError}`);
  }
  throw new Error(`BuildSOL falló tras 3 intentos. ${lastError}`);
}

function writeAtomic(target: string, buffer: Buffer) {
  const temp = `${target}.tmp`;
  fs.writeFileSync(temp, buffer);
  fs.renameSync(temp, target);
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  const plan: { id: CarreraId; slug: string; text: string; target: string; kind: string }[] = [];

  for (const id of options.ids) {
    const career = CARRERAS_BY_ID[id];
    const dir = path.join(process.cwd(), 'public', 'assets', 'carreras', career.slug);
    plan.push({
      id,
      slug: career.slug,
      text: career.guionResumenSol,
      target: path.join(dir, 'audio-resumen.mp3'),
      kind: 'resumen',
    });
    plan.push({
      id,
      slug: career.slug,
      text: career.guionDiaSol,
      target: path.join(dir, 'audio-dia.mp3'),
      kind: 'día',
    });
  }

  const pending = plan.filter(({ target }) => {
    if (options.force) return true;
    if (!fs.existsSync(target)) return true;
    return fs.statSync(target).size < MIN_MP3_BYTES;
  });

  console.log(`Carreras: ${options.ids.length} · archivos planificados: ${plan.length} · por generar: ${pending.length}`);
  if (options.dryRun) {
    for (const item of plan) {
      const exists = fs.existsSync(item.target) ? fs.statSync(item.target).size : 0;
      console.log(
        `${item.target.endsWith('audio-resumen.mp3') ? 'resumen' : 'día    '} ${item.id} ${item.slug} · ${item.text.length} caracteres` +
          ` · ${exists > 0 ? `ya existe (${exists} B)` : 'falta'}`
      );
    }
    return;
  }

  const apiKey = loadApiKey();
  const balance = await remainingCharacters(apiKey);
  const needed = pending.reduce((total, item) => total + item.text.length, 0);
  if (balance !== null) {
    console.log(`Caracteres BuildSOL disponibles: ${balance} · necesarios: ${needed}`);
    if (balance < needed) {
      console.warn(`Aviso: faltan ${needed - balance} caracteres; algunos archivos podrían no generarse.`);
    }
  }

  let generated = 0;
  let skipped = plan.length - pending.length;
  let failed = 0;
  const failures: string[] = [];

  for (const item of pending) {
    if (fs.existsSync(item.target) && !options.force && fs.statSync(item.target).size >= MIN_MP3_BYTES) {
      skipped += 1;
      continue;
    }
    process.stdout.write(`Generando ${item.id} ${item.slug} (${item.kind}, ${item.text.length} caracteres)… `);
    try {
      fs.mkdirSync(path.dirname(item.target), { recursive: true });
      const audio = await synthesize(apiKey, item.text);
      writeAtomic(item.target, audio);
      generated += 1;
      console.log(`ok (${audio.length} B)`);
    } catch (error) {
      failed += 1;
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${item.id} ${item.slug}/${item.target.split(path.sep).pop()}: ${message}`);
      console.log(`ERROR: ${message}`);
      if (message.includes('Sin caracteres disponibles')) {
        console.log('Se detiene la generación: no quedan caracteres en BuildSOL.');
        break;
      }
    }
    await sleep(REQUEST_DELAY_MS);
  }

  console.log(`\nResumen: ${generated} generados · ${skipped} omitidos · ${failed} fallidos.`);
  if (failures.length > 0) {
    console.log('Incidencias:');
    for (const failure of failures) console.log(`  - ${failure}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
