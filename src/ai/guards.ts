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
import { mencionaSueldo } from './sueldos';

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
      `Las cifras ${inventadas.join(', ')} no están en las fichas del CSV. Quítalas o cópialas exactas de la ficha.`
    );
  }
  if (mencionaSueldo(texto)) {
    problemas.push(
      'El CSV no tiene datos de sueldos: no hables de sueldos ni de cuánto se gana. La pensión es lo que se PAGA por estudiar, no lo que se gana al trabajar.'
    );
  }
  if (/\bdebes (estudiar|elegir|seguir)\b/i.test(texto)) {
    problemas.push('No ordenes al estudiante qué estudiar: la herramienta orienta, no decide.');
  }
  return problemas;
}
