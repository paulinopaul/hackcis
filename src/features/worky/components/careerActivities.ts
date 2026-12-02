import type { AreaCarrera, CarreraId } from '@/domain/vocational/types';

type ActivityStep = {
  prompt: string;
  choices: { label: string; feedback: string }[];
};

export type CareerActivityKind = 'technology' | 'architecture' | 'business';

export const activities: Record<
  CareerActivityKind,
  { title: string; intro: string; reflection: string; steps: ActivityStep[] }
> = {
  technology: {
    title: 'Investiga una falla tecnológica',
    intro: 'Sigue un caso de prueba. Cada decisión muestra una forma de observar, comprobar y comunicar.',
    reflection: 'En tecnología, probar una hipótesis y explicar lo que encontraste también forma parte del trabajo.',
    steps: [
      {
        prompt: 'Una aplicación escolar dejó de enviar avisos. ¿Por dónde empezarías?',
        choices: [
          { label: 'Reproducir el fallo en otro dispositivo', feedback: 'Comparar dispositivos ayuda a distinguir un fallo general de uno local.' },
          { label: 'Preguntar a quienes tuvieron el problema', feedback: 'Conocer cuándo empezó y qué tienen en común los casos ayuda a definir el problema.' },
        ],
      },
      {
        prompt: 'Ya tienes algunas pistas. ¿Qué comprobarías ahora?',
        choices: [
          { label: 'Revisar si hubo una actualización reciente', feedback: 'Una actualización puede ser una hipótesis; conviene probarla antes de asumir que es la causa.' },
          { label: 'Comparar la conexión en los dispositivos afectados', feedback: 'Comparar condiciones permite separar un problema de red de uno de la aplicación.' },
        ],
      },
      {
        prompt: '¿Cómo cerrarías esta primera investigación?',
        choices: [
          { label: 'Registrar los pasos y el resultado de la prueba', feedback: 'Anotar los pasos permite que otra persona repita la prueba y confirme el resultado.' },
          { label: 'Compartir una solución temporal y seguir probando', feedback: 'Comunicar una alternativa ayuda a las personas afectadas mientras se investiga.' },
        ],
      },
    ],
  },
  architecture: {
    title: 'Diseña y prueba un espacio',
    intro: 'Resuelve un reto de diseño considerando comodidad, circulación y las necesidades de quienes usarán el espacio.',
    reflection: 'Arquitectura e ingeniería combinan creatividad con medidas, pruebas, seguridad y colaboración.',
    steps: [
      {
        prompt: 'Un aula necesita más luz y una circulación clara. ¿Qué revisarías primero?',
        choices: [
          { label: 'Ubicación de ventanas y luz natural', feedback: 'La luz influye en el uso del espacio; observar sus cambios durante el día aporta evidencia.' },
          { label: 'Distribución de mesas y pasillos', feedback: 'La distribución puede facilitar el movimiento y el acceso a distintas zonas.' },
        ],
      },
      {
        prompt: '¿Cómo comprobarías que todas las personas pueden recorrer el aula?',
        choices: [
          { label: 'Medir el ancho de los pasillos y las entradas', feedback: 'Medir los recorridos permite comprobar accesibilidad y seguridad, no solo apariencia.' },
          { label: 'Probar el recorrido con personas que usarán el aula', feedback: 'Observar a quienes utilizarán el espacio puede revelar obstáculos que no se ven en un plano.' },
        ],
      },
      {
        prompt: 'Antes de construir, ¿qué harías para revisar la propuesta?',
        choices: [
          { label: 'Armar una maqueta sencilla y pedir comentarios', feedback: 'Una maqueta facilita explicar la idea y ajustar el diseño con comentarios.' },
          { label: 'Comparar el plano con las medidas del espacio', feedback: 'Verificar medidas ayuda a detectar incompatibilidades antes de ejecutar el proyecto.' },
        ],
      },
    ],
  },
  business: {
    title: 'Organiza una feria escolar',
    intro: 'Toma decisiones con un presupuesto ficticio. No hay una única respuesta: observa las consecuencias y ajusta.',
    reflection: 'En negocios se planifica, se observan resultados y se adapta la propuesta a las necesidades del público.',
    steps: [
      {
        prompt: 'Distribuye un presupuesto ficticio de S/ 100.',
        choices: [
          { label: 'Probar esta distribución', feedback: 'Decidir cuánto destinar a materiales, difusión y reserva hace visibles las prioridades.' },
        ],
      },
      {
        prompt: '¿Qué dato observarías durante la feria?',
        choices: [
          { label: 'Cuántas personas se acercan después de ver la difusión', feedback: 'Observar visitas ayuda a saber si el mensaje está llegando al público.' },
          { label: 'Cuántos productos quedan al final del día', feedback: 'Revisar lo que queda ayuda a estimar la demanda y planificar futuras compras.' },
        ],
      },
      {
        prompt: 'Si algo no sale como esperabas, ¿qué harías?',
        choices: [
          { label: 'Ajustar la siguiente compra con los datos observados', feedback: 'Usar datos de la actividad ayuda a planificar mejor la siguiente compra.' },
          { label: 'Conversar con el equipo y probar un cambio pequeño', feedback: 'Probar un cambio pequeño permite aprender sin dar por hecho qué funcionará.' },
        ],
      },
    ],
  },
};

export function getCareerActivityKind(
  area: AreaCarrera,
  careerId: CarreraId,
): CareerActivityKind | null {
  if (area === 'Tecnología') return 'technology';
  if (area === 'Negocios') return 'business';
  if (area === 'Ingeniería' || careerId === 'C25') return 'architecture';
  return null;
}

export function normalizeBusinessAllocation(materials: number, promotion: number) {
  const safeMaterials = Math.max(0, Math.min(100, Math.round(materials)));
  const safePromotion = Math.max(0, Math.min(100 - safeMaterials, Math.round(promotion)));
  return {
    materials: safeMaterials,
    promotion: safePromotion,
    reserve: 100 - safeMaterials - safePromotion,
  };
}

export function getBusinessFeedback(allocation: ReturnType<typeof normalizeBusinessAllocation>) {
  if (allocation.materials < 35) {
    return 'Revisa si queda suficiente para preparar los productos que quieres ofrecer.';
  }
  if (allocation.reserve < 10) {
    return 'Una reserva pequeña deja menos margen para responder a un imprevisto.';
  }
  return 'Compara el plan con lo que observes en la feria; puedes ajustar las prioridades.';
}
