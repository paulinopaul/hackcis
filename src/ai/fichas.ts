/**
 * Fichas de carrera construidas SOLO desde manantial-carreras.csv
 * (vía carreras.generated.ts). El modelo nunca escribe cifras: las
 * duraciones, pensiones, requisitos y salidas laborales vienen de aquí.
 */
import { CARRERAS, CARRERAS_BY_ID } from '@/data/carreras';
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { extractExtraCostsHint, formatPensionRange } from '@/domain/vocational/formatters';
import type { Carrera, CarreraBase, CarreraId } from '@/domain/vocational/types';
import type { FichaCarrera } from './schemas';

const BASE_BY_ID = new Map<string, CarreraBase>(CARRERAS_BASE.map((c) => [c.id, c]));
const BASE_BY_SLUG = new Map<string, CarreraBase>(CARRERAS_BASE.map((c) => [c.slug, c]));

export function getCarreraBaseById(id: string): CarreraBase | undefined {
  return BASE_BY_ID.get(id);
}

export function getCarreraBaseBySlug(slug: string): CarreraBase | undefined {
  return BASE_BY_SLUG.get(slug);
}

export function toFicha(carrera: CarreraBase): FichaCarrera {
  const editorial = CARRERAS_BY_ID[carrera.id];
  return {
    id: carrera.id,
    slug: carrera.slug as FichaCarrera['slug'],
    nombre: carrera.nombre,
    tipo: carrera.tipo,
    duracionAnios: carrera.duracionAnios,
    pensionMinSoles: carrera.pensionMinSoles,
    pensionMaxSoles: carrera.pensionMaxSoles,
    pensionTexto: formatPensionRange(carrera),
    requisitos: [...carrera.requisitos],
    salidasLaborales: [...carrera.salidasLaborales],
    // Campos enriquecidos: SIEMPRE desde el CSV y la editorial, nunca desde el modelo.
    area: carrera.area,
    cursosRelacionados: [...carrera.cursosRelacionados],
    gastosExtra: extractExtraCostsHint(carrera.requisitos),
    temasClave: editorial.temasClaveSimple.slice(0, 3).map((t) => t.titulo),
    unDia: editorial.unDiaEnLaVida.slice(0, 3),
  };
}

/**
 * Única forma de mencionar la pensión en textos para el estudiante: siempre
 * aclara que es lo que se PAGA por estudiar (nunca un sueldo).
 *   "La pensión, que es lo que se paga por estudiar, va desde S/ 0 (opción pública/beca) hasta S/ 900/mes."
 */
export function describirPension(ficha: Pick<FichaCarrera, 'pensionTexto'>): string {
  const rango = ficha.pensionTexto.charAt(0).toLowerCase() + ficha.pensionTexto.slice(1);
  return `La pensión, que es lo que se paga por estudiar, va ${rango}.`;
}

/** Etiqueta corta para los datos que recibe el modelo. */
export function etiquetaPension(ficha: Pick<FichaCarrera, 'pensionTexto'>): string {
  return `Pensión (lo que se PAGA por estudiar, no un sueldo): ${ficha.pensionTexto}`;
}

/**
 * Una línea de datos oficiales por carrera, escrita por el CÓDIGO (nunca por el
 * modelo), con cada cifra pegada al nombre de su carrera:
 *   "Desarrollo de Software: 3 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 900/mes."
 */
export function lineaDatosOficiales(ficha: FichaCarrera): string {
  return `${ficha.nombre}: ${ficha.duracionAnios} años; pensión (lo que se paga por estudiar): ${ficha.pensionTexto}.`;
}

export function fichaById(id: CarreraId | string): FichaCarrera {
  const carrera = getCarreraBaseById(id);
  if (!carrera) throw new Error(`Carrera desconocida: ${id}`);
  return toFicha(carrera);
}

export function fichaBySlug(slug: string): FichaCarrera {
  const carrera = getCarreraBaseBySlug(slug);
  if (!carrera) throw new Error(`Carrera desconocida: ${slug}`);
  return toFicha(carrera);
}

// ---------------------------------------------------------------------------
// Búsqueda por texto libre (nombre, ID, slug, alias)
// ---------------------------------------------------------------------------

/** Minúsculas, sin tildes ni signos, espacios simples. */
function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Palabras que no aportan a la búsqueda ("quiero estudiar una carrera de..."). */
const STOPWORDS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'e', 'o', 'u',
  'en', 'a', 'al', 'para', 'por', 'con', 'sin', 'que', 'como', 'es', 'son', 'mi', 'me',
  'te', 'se', 'lo', 'su', 'sus', 'esta', 'este', 'esto', 'muy', 'mas', 'pero', 'si', 'no',
  'quiero', 'quisiera', 'estudiar', 'estudio', 'estudia', 'carrera', 'carreras', 'sobre',
  'cual', 'cuales', 'donde', 'cuanto', 'cuanta',
]);

/**
 * Alias y sinónimos curados para las 40 carreras. Se comparan por palabras
 * completas (o prefijo de 4+ letras) dentro de la consulta. Cada ID aparece al
 * menos una vez para que ninguna carrera quede fuera de la búsqueda por texto.
 */
const ALIASES: ReadonlyArray<readonly [string, CarreraId]> = [
  ['sistemas', 'C01'],
  ['datos', 'C02'],
  ['ingenieria de software', 'C03'],
  ['ciber', 'C04'],
  ['ciberseguridad', 'C04'],
  ['electronica', 'C05'],
  ['industrial', 'C06'],
  ['civil', 'C07'],
  ['mecanica', 'C08'],
  ['ambiental', 'C09'],
  ['mineria', 'C10'],
  ['minas', 'C10'],
  ['medicina', 'C11'],
  ['medico', 'C11'],
  ['enfermeria', 'C12'],
  ['psicologia', 'C13'],
  ['psicologo', 'C13'],
  ['odontologia', 'C14'],
  ['dental', 'C14'],
  ['nutricion', 'C15'],
  ['administracion', 'C16'],
  ['contabilidad', 'C17'],
  ['economia', 'C18'],
  ['marketing', 'C19'],
  ['negocios', 'C20'],
  ['negocios internacionales', 'C20'],
  ['derecho', 'C21'],
  ['abogado', 'C21'],
  ['comunicacion', 'C22'],
  ['comunicaciones', 'C22'],
  ['educacion', 'C23'],
  ['trabajo social', 'C24'],
  ['arquitectura', 'C25'],
  ['diseno grafico', 'C26'],
  ['grafico', 'C26'],
  ['software', 'C27'],
  ['redes', 'C28'],
  ['nube', 'C28'],
  ['computacion', 'C28'],
  ['soporte', 'C29'],
  ['web', 'C30'],
  ['electronica industrial', 'C31'],
  ['automatizacion', 'C31'],
  ['mecatronica', 'C32'],
  ['automotriz', 'C32'],
  ['electricidad', 'C33'],
  ['electrico', 'C33'],
  ['enfermeria tecnica', 'C34'],
  ['gastronomia', 'C35'],
  ['cocina', 'C35'],
  ['administracion de empresas', 'C36'],
  ['contabilidad tecnica', 'C37'],
  ['logistica', 'C38'],
  ['marketing digital', 'C39'],
  ['publicidad', 'C39'],
  ['turismo', 'C40'],
  ['hoteleria', 'C40'],
];

function tokensDe(texto: string): string[] {
  return normalizarTexto(texto).split(' ').filter(Boolean);
}

/** ¿La frase del alias aparece como secuencia de palabras dentro de la consulta? */
function contieneAlias(consultaTokens: string[], aliasTokens: string[]): boolean {
  if (aliasTokens.length === 0 || aliasTokens.length > consultaTokens.length) return false;
  for (let i = 0; i + aliasTokens.length <= consultaTokens.length; i++) {
    const coincide = aliasTokens.every((palabra, j) => {
      const token = consultaTokens[i + j];
      return token === palabra || (palabra.length >= 4 && token.startsWith(palabra));
    });
    if (coincide) return true;
  }
  return false;
}

const PUNTAJE_MINIMO = 1;

/**
 * Resuelve una carrera a partir de texto libre (nombre, nombre parcial, ID C01–C40
 * o slug) con normalización de tildes y mayúsculas.
 *
 * Orden: coincidencia exacta por ID, slug o nombre; si no, puntaje por palabras del
 * nombre más alias curados. Desempate determinista: nombre que contiene toda la
 * consulta, luego mayor puntaje y, por último, ID ascendente. Un texto sin relación
 * con el catálogo devuelve `undefined`.
 *
 * `excluirId` permite buscar "la otra carrera" al comparar dentro de una conversación
 * (útil para el respaldo determinista); no cambia el uso normal de un solo argumento.
 */
export function buscarCarreraPorTexto(query: string, excluirId?: CarreraId | string): Carrera | undefined {
  const normalizada = normalizarTexto(query);
  if (!normalizada) return undefined;

  const pool = excluirId ? CARRERAS.filter((c) => c.id !== excluirId) : CARRERAS;
  const compacta = normalizada.replace(/ /g, '');

  const porId = pool.find((c) => c.id.toLowerCase() === compacta);
  if (porId) return porId;

  const porSlug = pool.find((c) => normalizarTexto(c.slug.replace(/-/g, ' ')) === normalizada);
  if (porSlug) return porSlug;

  const porNombre = pool.find((c) => normalizarTexto(c.nombre) === normalizada);
  if (porNombre) return porNombre;

  const consultaTokens = tokensDe(query).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  if (consultaTokens.length === 0) return undefined;

  const frasesAlias = ALIASES.map(([alias, id]) => ({
    id,
    tokens: tokensDe(alias).filter((t) => !STOPWORDS.has(t)),
  }));

  const puntuados = pool
    .map((carrera) => {
      const nombreTokens = new Set(tokensDe(carrera.nombre));
      const nombreTokensLista = tokensDe(carrera.nombre);
      let puntaje = 0;

      for (const frase of frasesAlias) {
        if (frase.id === carrera.id && contieneAlias(consultaTokens, frase.tokens)) {
          puntaje += 3 + frase.tokens.length;
        }
      }
      for (const token of consultaTokens) {
        if (nombreTokens.has(token)) {
          puntaje += 1;
        } else if (token.length >= 5 && nombreTokensLista.some((nt) => nt.startsWith(token))) {
          puntaje += 0.5;
        }
      }

      return { carrera, puntaje, contieneConsulta: tokensDe(carrera.nombre).join(' ').includes(normalizada) };
    })
    .filter((c) => c.puntaje >= PUNTAJE_MINIMO);

  if (puntuados.length === 0) return undefined;

  puntuados.sort((a, b) => {
    if (a.contieneConsulta !== b.contieneConsulta) return a.contieneConsulta ? -1 : 1;
    if (a.puntaje !== b.puntaje) return b.puntaje - a.puntaje;
    return a.carrera.id.localeCompare(b.carrera.id);
  });

  return puntuados[0].carrera;
}
