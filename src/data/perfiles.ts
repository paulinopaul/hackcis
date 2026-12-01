import { PERFILES_BASE } from './perfiles.generated';
import type { PerfilEstudiante } from '@/domain/vocational/types';

export const PERFILES: readonly PerfilEstudiante[] = PERFILES_BASE;

export function getPerfilById(id: string): PerfilEstudiante | undefined {
  return PERFILES.find((p) => p.id === id);
}
