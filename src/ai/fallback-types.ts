import { z } from 'zod';
import { CarreraIdEnum, EmitirRecomendacionesSchema, RespuestaCarreraSchema } from './schemas';

export const FallbackDemosSchema = z.object({
  generadoEn: z.string(),
  modelo: z.string(),
  /** Recomendación precalculada por perfil ficticio (P01–P10). */
  recomendaciones: z.record(z.string().regex(/^P(0[1-9]|10)$/), EmitirRecomendacionesSchema),
  /** Respuestas precalculadas a las preguntas sugeridas del mini-chat, por carrera. */
  respuestasCarrera: z.record(
    CarreraIdEnum,
    z.array(z.object({ pregunta: z.string(), respuesta: RespuestaCarreraSchema }))
  ),
});

export type FallbackDemos = z.infer<typeof FallbackDemosSchema>;
