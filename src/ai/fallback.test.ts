import { describe, expect, it } from 'vitest';
import { CARRERAS } from '@/data/carreras';
import { PERFILES } from '@/data/perfiles';
import { FALLBACK_DEMOS } from './fallback-demos.generated';
import { FallbackDemosSchema } from './fallback-types';
import { fallbackCareerQa, fallbackDiscovery, recomendacionDeterminista, respuestaDeterminista } from './fallback-service';
import { CARRERAS_BASE } from '@/data/carreras.generated';
import { describirPension, fichaById, fichaBySlug, lineaDatosOficiales } from './fichas';
import { cifrasPermitidas, numerosEnTexto, revisarTexto, tieneCifras } from './guards';
import { ChatResponseSchema } from './schemas';
import { scoreCarreras } from './scoring-provisional';
import { senalesDesdePerfil, interesesEnTexto } from './senales';
import { mencionaSueldo, pensionSinAclarar } from './sueldos';

describe('Guardas de cifras', () => {
  it('lee cifras con separadores de miles', () => {
    expect(numerosEnTexto('Desde S/ 0 hasta S/ 2,200/mes, 5 años; 2 200 o 2.200')).toEqual([0, 2200, 5, 2200, 2200]);
  });

  it('acepta cifras del CSV y rechaza inventadas, porcentajes y órdenes', () => {
    const permitidas = cifrasPermitidas([fichaById('C01')]);
    expect(revisarTexto('Dura 5 años, hasta S/ 2,200.', permitidas)).toEqual([]);
    expect(revisarTexto('Dura 4 años.', permitidas)[0]).toContain('4');
    expect(revisarTexto('Encaja al 90%.', permitidas)[0]).toContain('porcentajes');
    expect(revisarTexto('Debes estudiar esto.', permitidas)[0]).toContain('no decide');
  });
});

describe('Pre-scoring provisional con los perfiles ficticios', () => {
  const top = (id: string, n = 3) => {
    const perfil = PERFILES.find((p) => p.id === id)!;
    return scoreCarreras(senalesDesdePerfil(perfil), CARRERAS).slice(0, n).map((s) => s.slug);
  };

  it('P01 (tecnología, S/ 800, carrera corta) prioriza programas técnicos de tecnología', () => {
    expect(top('P01')).toContain('desarrollo-de-software');
  });
  it('P06 (máquinas y autos, programa técnico) pone Mecatrónica Automotriz primero', () => {
    expect(top('P06', 1)).toEqual(['mecatronica-automotriz']);
  });
  it('P09 (opción pública o beca) solo recibe carreras con pensión desde S/ 0 en su top 3', () => {
    for (const slug of top('P09')) expect(fichaBySlug(slug).pensionMinSoles).toBe(0);
  });
  it('"redes sociales" no se confunde con "redes"', () => {
    expect(interesesEnTexto('me gustan las redes sociales')).toEqual(['redes sociales']);
  });
});

describe('Respaldo determinista', () => {
  it('da 3 recomendaciones válidas y distintas para los 10 perfiles ficticios', () => {
    for (const perfil of PERFILES) {
      const rec = recomendacionDeterminista([{ role: 'user', content: 'Hola' }], perfil);
      expect(new Set(rec.recomendaciones.map((r) => r.slug)).size).toBe(3);
      for (const r of rec.recomendaciones) {
        expect(revisarTexto(r.porQueEncaja, cifrasPermitidas([fichaBySlug(r.slug)], perfil))).toEqual([]);
      }
    }
  });

  it('sin perfil usa los intereses que el estudiante escribió', () => {
    const rec = recomendacionDeterminista([{ role: 'user', content: 'Me encanta cocinar y emprender' }]);
    expect(rec.recomendaciones.map((r) => r.slug)).toContain('gastronomia');
  });

  it('responde preguntas de carrera solo con datos del CSV', () => {
    const ficha = fichaById('C11');
    expect(respuestaDeterminista('¿Cuánto dura?', ficha).texto).toContain('7 años');
    expect(respuestaDeterminista('¿Cuánto cuesta?', ficha).texto).toContain(describirPension(ficha));
    expect(respuestaDeterminista('¿Cuánto gana un médico?', ficha).texto).toContain('No tenemos datos de sueldos');
  });

  it('las respuestas del respaldo cumplen el contrato', () => {
    const r1 = fallbackDiscovery({ mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }] }, 'test');
    const r2 = fallbackDiscovery(
      { mode: 'discovery', messages: [{ role: 'user', content: 'Hola' }], activeProfileId: 'P09', resultadoDirecto: true },
      'test'
    );
    const r3 = fallbackCareerQa(
      { mode: 'career_qa', activeCarreraId: 'C40', messages: [{ role: 'user', content: '¿Qué requisitos piden?' }] },
      'test'
    );
    for (const r of [r1, r2, r3]) expect(ChatResponseSchema.parse(r).meta.source).toBe('fallback');
  });

  it('las respuestas precalculadas cumplen el esquema', () => {
    expect(() => FallbackDemosSchema.parse(FALLBACK_DEMOS)).not.toThrow();
  });

  it('respuestas precalculadas del mini-chat: el modelo no escribió cifras y cada cifra es una línea oficial del CSV', () => {
    const lineasValidas = new Set(CARRERAS_BASE.map((c) => lineaDatosOficiales(fichaById(c.id))));
    const malas: string[] = [];
    for (const [id, respuestas] of Object.entries(FALLBACK_DEMOS.respuestasCarrera)) {
      for (const { pregunta, respuesta } of respuestas ?? []) {
        const [delModelo, datos = ''] = respuesta.texto.split(' Según la ficha oficial:');
        if (tieneCifras(delModelo) || tieneCifras(respuesta.invitacionFamilia ?? '')) {
          malas.push(`${id} "${pregunta}": cifras escritas por el modelo → ${delModelo}`);
        }
        const lineas = datos.match(/ [^:]+: \d+ años; pensión \(lo que se paga por estudiar\): [^.]+\./g) ?? [];
        if (datos.replace(/ [^:]+: \d+ años; pensión \(lo que se paga por estudiar\): [^.]+\./g, '').trim() !== '') {
          malas.push(`${id} "${pregunta}": datos con formato inesperado → ${datos}`);
        }
        for (const l of lineas) if (!lineasValidas.has(l.trim())) malas.push(`${id} "${pregunta}": línea que no es del CSV → ${l}`);
      }
    }
    expect(malas).toEqual([]);
  });
});

describe('Respaldo determinista enriquecido (datos curados)', () => {
  const instituciones = [
    'PUCP', 'UNI', 'UNMSM', 'UPC', 'USIL', 'UTEC', 'Cayetano', 'Senati', 'Tecsup',
    'ISIL', 'Cibertec', 'San Marcos', 'Ricardo Palma', 'USMP', 'Villarreal',
  ];
  const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sinInstituciones = (texto: string) => {
    for (const institucion of instituciones) {
      // Palabra completa: "UNI" no debe confundirse con "universitaria" ni "uniforme".
      expect(texto, institucion).not.toMatch(new RegExp(`\\b${escapar(institucion)}\\b`, 'i'));
    }
  };

  it('responde qué se estudia con temas clave y cursos del colegio', () => {
    const ficha = fichaById('C27');
    const { texto } = respuestaDeterminista('¿Qué se estudia en esta carrera?', ficha);
    expect(texto).toContain(ficha.temasClave![0]);
    expect(texto).toContain(ficha.cursosRelacionados![0]);
    sinInstituciones(texto);
    expect(mencionaSueldo(texto)).toBe(false);
  });

  it('responde cómo es un día típico con los tres momentos curados', () => {
    const ficha = fichaById('C35');
    const { texto } = respuestaDeterminista('¿Cómo es un día ahí?', ficha);
    for (const momento of ficha.unDia!) expect(texto).toContain(momento);
    sinInstituciones(texto);
    expect(mencionaSueldo(texto)).toBe(false);
  });

  it('responde gastos extra y materiales desde los requisitos del CSV', () => {
    const ficha = fichaById('C35');
    const { texto } = respuestaDeterminista('¿Qué gastos extra tengo que prever?', ficha);
    expect(ficha.gastosExtra!.length).toBeGreaterThan(0);
    expect(texto).toContain(ficha.gastosExtra![0]);
    expect(texto.toLowerCase()).toContain('uniforme');
    sinInstituciones(texto);
    expect(mencionaSueldo(texto)).toBe(false);
  });

  it('compara dos carreras cuando la pregunta nombra otra', () => {
    const ficha = fichaById('C12');
    const otra = fichaById('C15');
    const { texto } = respuestaDeterminista('¿En qué se diferencia de Nutrición y Dietética?', ficha);
    expect(texto).toContain(ficha.nombre);
    expect(texto).toContain(otra.nombre);
    expect(texto).toContain(`${ficha.duracionAnios} años`);
    expect(texto).toContain(`${otra.duracionAnios} años`);
    expect(texto).toContain(ficha.pensionTexto);
    expect(texto).toContain(otra.pensionTexto);
    expect(texto.length).toBeLessThanOrEqual(700);
    sinInstituciones(texto);
    expect(texto).not.toMatch(/ganar[áa]s|sueldo de|empleo asegurado|prácticas (pagadas )?garantizadas/i);
  });

  it('fallbackCareerQa compara ambas fichas cuando se nombra una segunda carrera', () => {
    const res = fallbackCareerQa(
      {
        mode: 'career_qa',
        activeCarreraId: 'C12',
        messages: [{ role: 'user', content: '¿En qué se diferencia de Nutrición y Dietética?' }],
      },
      'test'
    );
    expect(res.type).toBe('respuesta_carrera');
    if (res.type === 'respuesta_carrera') {
      expect(res.respuesta.texto).toContain('Enfermería');
      expect(res.respuesta.texto).toContain('Nutrición y Dietética');
    }
  });

  it('mantiene la respuesta precalculada de una pregunta de demo', () => {
    const pregunta = '¿Cuál es la diferencia con Ingeniería de Software?';
    const demo = FALLBACK_DEMOS.respuestasCarrera['C01']!.find((r) => r.pregunta === pregunta)!;
    const res = fallbackCareerQa(
      { mode: 'career_qa', activeCarreraId: 'C01', messages: [{ role: 'user', content: pregunta }] },
      'test'
    );
    expect(res.type === 'respuesta_carrera' && res.respuesta.texto).toBe(demo.respuesta.texto);
  });

  it('la respuesta por defecto no inventa institución ni sueldo y aclara la pensión', () => {
    for (const carrera of CARRERAS_BASE) {
      const ficha = fichaById(carrera.id);
      const { texto } = respuestaDeterminista('Cuéntame de la carrera', ficha);
      sinInstituciones(texto);
      expect(mencionaSueldo(texto), carrera.id).toBe(false);
      expect(pensionSinAclarar(texto), carrera.id).toEqual([]);
    }
  });
});
