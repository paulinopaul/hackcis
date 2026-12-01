/**
 * Guardas sobre el TEXTO que escribe el modelo.
 *
 * Regla del proyecto: las cifras de carreras salen solo del CSV. El modelo
 * puede repetir una cifra únicamente si aparece en las fichas que consultó
 * (o en los datos del perfil ficticio). Cualquier otra cifra se rechaza y
 * se le devuelve el error para que reescriba el texto.
 */
import type { PerfilEstudiante } from '@/domain/vocational/types';
import type { FichaCarrera } from './schemas';
import { mencionaSueldo, pensionSinAclarar } from './sueldos';

/** Extrae números de un texto: "S/ 2,200", "2 200", "2.200", "5 años" → [2200, 2200, 2200, 5]. */
export function numerosEnTexto(texto: string): number[] {
  const matches = texto.match(/\d{1,3}(?:[.,\s]\d{3})+(?!\d)|\d+/g) ?? [];
  return matches.map((m) => Number(m.replace(/[.,\s]/g, '')));
}

export function cifrasPermitidas(fichas: FichaCarrera[], perfil?: PerfilEstudiante): Set<number> {
  const permitidas = new Set<number>();
  for (const f of fichas) {
    permitidas.add(f.duracionAnios);
    permitidas.add(f.pensionMinSoles);
    permitidas.add(f.pensionMaxSoles);
  }
  if (perfil) {
    permitidas.add(perfil.presupuestoMensualSoles);
    permitidas.add(perfil.edad);
    for (const n of numerosEnTexto(perfil.grado)) permitidas.add(n);
  }
  return permitidas;
}

/** Devuelve la lista de problemas del texto (vacía si está bien). */
export function revisarTexto(texto: string, permitidas: Set<number>): string[] {
  const problemas: string[] = [];
  if (texto.includes('%')) problemas.push('No uses porcentajes.');
  const inventadas = [...new Set(numerosEnTexto(texto).filter((n) => !permitidas.has(n)))];
  if (inventadas.length > 0) {
    problemas.push(
      `Las cifras ${inventadas.join(', ')} no están en las fichas del CSV ni las dijo el estudiante. Quítalas; nunca cambies una cifra por otra.`
    );
  }
  if (mencionaSueldo(texto)) {
    problemas.push(
      'El CSV no tiene datos de sueldos: no hables de sueldos, de cuánto se gana ni de si se puede vivir de esto. La pensión es lo que se PAGA por estudiar, no lo que se gana al trabajar. Si el estudiante pregunta por ingresos, usa responder_sin_datos_de_ingresos.'
    );
  }
  if (/\bdebes (estudiar|elegir|seguir)\b/i.test(texto)) {
    problemas.push('No ordenes al estudiante qué estudiar: la herramienta orienta, no decide.');
  }
  return problemas;
}

const CIFRA_EN_PALABRAS_RE =
  /\b(un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+(anos|años)\b|\b(cien|doscientos|trescientos|cuatrocientos|quinientos|seiscientos|setecientos|ochocientos|novecientos|mil)\b/i;

/** ¿El texto trae cifras, en dígitos ("S/ 900", "5 años") o en palabras ("cinco años", "novecientos")? */
export function tieneCifras(texto: string): boolean {
  const sinTildes = texto.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return numerosEnTexto(texto).length > 0 || CIFRA_EN_PALABRAS_RE.test(sinTildes);
}

/**
 * Para textos INFORMATIVOS (recomendaciones y respuestas del mini-chat), además:
 * toda mención de la pensión debe decir que es lo que se PAGA por estudiar.
 * No se aplica a las preguntas del agente ("¿tu familia puede pagar pensión?").
 */
export function revisarTextoParaEstudiante(texto: string, permitidas: Set<number>): string[] {
  const problemas = revisarTexto(texto, permitidas);
  if (pensionSinAclarar(texto).length > 0) {
    problemas.push(
      'Cada vez que menciones la pensión, aclara que es lo que se paga por estudiar. Ejemplo: "La pensión, que es lo que se paga por estudiar, va desde S/ 0 hasta S/ 900/mes."'
    );
  }
  return problemas;
}
