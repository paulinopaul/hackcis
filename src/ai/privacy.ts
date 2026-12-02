/**
 * Redacción de PII para menores antes de que el texto toque el LLM,
 * el estado visible o la extracción de cifras.
 *
 * Orden de aplicación importante: URL/correo antes que @usuario, teléfono
 * antes que DNI (un móvil de 9 dígitos no debe quedar partido en 8), y DNI
 * al final de los patrones numéricos para no comerse montos (`S/ 800`) ni
 * años (`3 años`). Todas las reglas son idempotentes sobre texto ya saneado.
 */
import type { ChatMessage } from './schemas';

export type PiiCategoria =
  | 'dni'
  | 'telefono'
  | 'email'
  | 'url'
  | 'usuario'
  | 'nombre'
  | 'direccion'
  | 'colegio';

export interface MensajeSanitizado {
  texto: string;
  piiDetectada: boolean;
  categorias: PiiCategoria[];
}

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s]+/gi;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const TELEFONO_RE = /(?<![\d])(?:\+?51[\s.-]?)?9\d{2}[\s.-]?\d{3}[\s.-]?\d{3}(?![\d])/g;
const DNI_RE = /(?<![\d])(?<!S\/ )(?<!S\/)\d{8}(?![\d])(?!\s*(?:años|año|anos)\b)/g;
const DNI_LABEL_RE = /\b(?:dni|d\.n\.i\.?)\s*:?\s*\[DNI\]/gi;
const HANDLE_RE = /(?<![\w@.])@[A-Za-z0-9_]{2,30}(?![\w.])/g;
const NOMBRE_RE =
  /\b(me llamo|mi nombre es)\s+([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:\s+(?!(?:y|e|o|de|del|la|el|los|las|mi|mis|tengo|vivo|estudio|con|para)\b)[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+){0,2})/gi;
const COLEGIO_RE =
  /\b(estudio en\s+(?:el\s+|la\s+)?(?:colegio|instituto|institución educativa|i\.e\.)\s+)(?!\[)([^,.;!?\n]+)/gi;
const DIRECCION_RE = /\b(vivo en\s+)(?!\[)([^,.;!?\n]+?)(?=\s*[,.;!?]|$)/gi;

function redactar(
  texto: string,
  patron: RegExp,
  reemplazo: string,
  categoria: PiiCategoria,
  categorias: PiiCategoria[]
): string {
  const saneado = texto.replace(patron, reemplazo);
  if (saneado !== texto) categorias.push(categoria);
  return saneado;
}

export function sanitizarMensajeEstudiante(texto: string): MensajeSanitizado {
  const encontradas: PiiCategoria[] = [];
  let saneado = texto;

  saneado = redactar(saneado, URL_RE, '[ENLACE]', 'url', encontradas);
  saneado = redactar(saneado, EMAIL_RE, '[CORREO]', 'email', encontradas);
  saneado = redactar(saneado, TELEFONO_RE, '[TELÉFONO]', 'telefono', encontradas);
  saneado = redactar(saneado, DNI_RE, '[DNI]', 'dni', encontradas);
  saneado = redactar(saneado, DNI_LABEL_RE, '[DNI]', 'dni', encontradas);
  saneado = redactar(saneado, HANDLE_RE, '[USUARIO]', 'usuario', encontradas);
  saneado = redactar(saneado, NOMBRE_RE, '$1 [NOMBRE]', 'nombre', encontradas);
  saneado = redactar(saneado, COLEGIO_RE, '$1[COLEGIO]', 'colegio', encontradas);
  saneado = redactar(saneado, DIRECCION_RE, '$1[DIRECCIÓN]', 'direccion', encontradas);

  const categorias = [...new Set(encontradas)];
  return { texto: saneado, piiDetectada: categorias.length > 0, categorias };
}

export function sanitizarHistorial(messages: ChatMessage[]): {
  messages: ChatMessage[];
  piiDetectada: boolean;
  categorias: PiiCategoria[];
} {
  const encontradas: PiiCategoria[] = [];
  const saneados = messages.map((message) => {
    const saneado = sanitizarMensajeEstudiante(message.content);
    encontradas.push(...saneado.categorias);
    return { ...message, content: saneado.texto };
  });
  const categorias = [...new Set(encontradas)];
  return { messages: saneados, piiDetectada: categorias.length > 0, categorias };
}
