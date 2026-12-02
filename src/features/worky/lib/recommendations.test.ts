import { describe, expect, it } from 'vitest';
import { mapRecommendationPayload, getDemoRecommendations } from './recommendations';

describe('recomendaciones de Worky', () => {
  it('explica las sugerencias de muestra con intereses del catálogo, sin puntajes', () => {
    const recommendations = getDemoRecommendations(['Tecnología']);

    expect(recommendations).toHaveLength(3);
    expect(recommendations[0].career.slug).toBe('ingenieria-de-sistemas');
    expect(recommendations[0].reason).toContain('tecnología');
    expect(recommendations[0].reason).not.toMatch(/\d+%|puntaje/i);
  });

  it('conserva las razones entregadas por el contrato del agente', () => {
    const result = mapRecommendationPayload({
      resumenHallazgos: 'Intereses mixtos.',
      invitacionFamilia: 'Conversemos sobre las opciones.',
      recomendaciones: [
        { slug: 'ingenieria-de-sistemas', etiquetaAfinidad: 'Afinidad muy alta', porQueEncaja: 'Explora lógica y tecnología.' },
        { slug: 'diseno-grafico', etiquetaAfinidad: 'Buen equilibrio práctico', porQueEncaja: 'Combina creatividad y comunicación.' },
        { slug: 'enfermeria', etiquetaAfinidad: 'Alternativa a explorar', porQueEncaja: 'Permite conocer el cuidado de la salud.' },
      ],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.recommendations.map(({ career }) => career.slug)).toEqual([
        'ingenieria-de-sistemas',
        'diseno-grafico',
        'enfermeria',
      ]);
      expect(result.recommendations[0].reason).toBe('Explora lógica y tecnología.');
    }
  });

  it('reporta slugs desconocidos en vez de ocultar recomendaciones inválidas', () => {
    const result = mapRecommendationPayload({
      resumenHallazgos: 'Resumen.',
      invitacionFamilia: 'Conversen.',
      recomendaciones: [
        { slug: 'slug-no-existente', etiquetaAfinidad: 'Afinidad muy alta', porQueEncaja: 'Razón.' },
        { slug: 'ingenieria-de-sistemas', etiquetaAfinidad: 'Buen equilibrio práctico', porQueEncaja: 'Razón.' },
        { slug: 'enfermeria', etiquetaAfinidad: 'Alternativa a explorar', porQueEncaja: 'Razón.' },
      ],
    });

    expect(result).toEqual({
      ok: false,
      error: 'El servicio de recomendaciones devolvió una carrera desconocida: "slug-no-existente".',
    });
  });
});
