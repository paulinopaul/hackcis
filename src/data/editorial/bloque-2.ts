import { createCareerTheme } from '@/domain/vocational/themes';
import type { CarreraEditorial } from '@/domain/vocational/types';

export type Bloque2Id =
  | 'C11' | 'C12' | 'C13' | 'C14' | 'C15'
  | 'C16' | 'C17' | 'C18' | 'C19' | 'C20';

export const EDITORIAL_BLOQUE_2: Record<Bloque2Id, CarreraEditorial> = {
  C11: {
    riasecCodes: ['I', 'S'],
    visualTheme: createCareerTheme('health-botanical', {
      canvasBg: '#EDF4F0',
      accent: '#1F6A5A',
      accentSoft: '#CAE4DC',
      promptAtmosphere: 'clean ivory, calming eucalyptus green, subtle warm coral accents',
      paperMotifs: ['paper stethoscope', 'anatomical heart layers', 'medical chart clipboard'],
    }),
    resumenSimple:
      'Diagnosticas enfermedades, acompañas pacientes y tomas decisiones clínicas complejas durante una formación larga de 7 años.',
    unDiaEnLaVida: [
      'Escuchas síntomas de pacientes, realizas exámenes físicos y solicitas análisis.',
      'Interpretar resultados clínicos para elegir tratamientos seguros y explicarlos con empatía.',
      'Trabajas en guardias o equipos multidisciplinarios junto con enfermería y especialistas.',
    ],
    temasClaveSimple: [
      { titulo: 'Cómo funciona el cuerpo humano', explicacion: 'Estudiar anatomía, fisiología y enfermedades en profundidad.' },
      { titulo: 'Razonamiento clínico', explicacion: 'Unir pistas de síntomas y exámenes para llegar a un diagnóstico.' },
      { titulo: 'Ética y trato humano', explicacion: 'Comunicar noticias difíciles con respeto y serenidad a familias.' },
    ],
    guionResumenSol:
      'Medicina Humana es una carrera de 7 años de estudio constante y admisión exigente, enfocada en diagnosticar y cuidar la vida. Explora cómo es su rutina antes de decidir.',
    guionDiaSol:
      'Imagina pasar visita en un hospital desde temprano, escuchar a cada paciente con atención, revisar análisis con el equipo médico y explicar el tratamiento sin palabras enredadas. Requiere constancia a largo plazo, y conviene compararla con otras opciones de salud.',
    preguntasSugeridasMiniChat: [
      '¿Por qué dura 7 años y qué implica el examen de admisión?',
      '¿Qué otras carreras de salud duran menos tiempo?',
    ],
  },
  C12: {
    riasecCodes: ['S', 'I', 'R'],
    visualTheme: createCareerTheme('health-botanical', {
      canvasBg: '#EEF5F3',
      accent: '#2B7A6F',
      accentSoft: '#CCE6E1',
      promptAtmosphere: 'soft teal-mint paper, clean white cotton texture, warm peach care details',
      paperMotifs: ['careful hands holding heart', 'vital signs monitor card', 'first aid kit'],
    }),
    resumenSimple:
      'Acompañas directamente la recuperación de pacientes, aplicas tratamientos y lideras cuidados en hospitales y comunidades.',
    unDiaEnLaVida: [
      'Controlas signos vitales, administras medicamentos y vigilas la evolución de pacientes.',
      'Coordinas con médicos y familiares para asegurar una recuperación segura y humana.',
      'Participas en campañas de vacunación, prevención y salud comunitaria.',
    ],
    temasClaveSimple: [
      { titulo: 'Cuidados clínicos y procedimientos', explicacion: 'Practicar curaciones, monitoreo y manejo seguro de pacientes.' },
      { titulo: 'Salud comunitaria y prevención', explicacion: 'Trabajar cerca de familias, colegios y postas médicas.' },
      { titulo: 'Comunicación empática bajo presión', explicacion: 'Dar tranquilidad y orientar en momentos delicados.' },
    ],
    guionResumenSol:
      'En Enfermería eres el puente más cercano con el paciente y su familia: cuidas, previenes y coordinas la atención diaria en salud. Escucha cómo se vive una jornada.',
    guionDiaSol:
      'Imagina iniciar turno revisando cómo pasó la noche cada paciente, administrar dosis con precisión y explicar a una familia qué señales cuidar en casa. Combina trato humano directo con criterio clínico sólido.',
    preguntasSugeridasMiniChat: [
      '¿En qué se diferencia de Enfermería Técnica?',
      '¿Solo se trabaja en hospitales o hay más lugares?',
    ],
  },
  C13: {
    riasecCodes: ['S', 'I'],
    visualTheme: createCareerTheme('health-botanical', {
      canvasBg: '#F1EFF6',
      accent: '#574E87',
      accentSoft: '#DDD9EE',
      promptAtmosphere: 'lavender-sage paper layers, warm cream notes, gentle amber sunlight',
      paperMotifs: ['intertwined conversation bubbles', 'mindfulness paper wave', 'counseling armchairs'],
    }),
    resumenSimple:
      'Comprendes emociones, conducta y procesos de aprendizaje para acompañar a personas en clínicas, colegios o empresas.',
    unDiaEnLaVida: [
      'Escuchas activamente en sesiones individuales o grupales sin juzgar.',
      'Aplicas evaluaciones psicológicas y diseñas estrategias de acompañamiento.',
      'Trabajas en bienestar escolar, clínica o selección y clima laboral.',
    ],
    temasClaveSimple: [
      { titulo: 'Conducta humana y desarrollo', explicacion: 'Entender cómo cambian las emociones y hábitos desde la niñez hasta la adultez.' },
      { titulo: 'Evaluación y escucha profesional', explicacion: 'Distinguir herramientas científicas de simples consejos cotidianos.' },
      { titulo: 'Ámbitos clínico, educativo y organizacional', explicacion: 'Explorar en qué espacios reales puede ejercerse la psicología.' },
    ],
    guionResumenSol:
      'Psicología va mucho más allá de dar consejos: investigas cómo pensamos y sentimos para acompañar procesos reales de bienestar. Descubre cómo es un día en esta área.',
    guionDiaSol:
      'Imagina dedicar la mañana a entrevistar estudiantes en un colegio, preparar un taller sobre manejo del estrés y analizar observaciones por la tarde. Exige saber escuchar con respeto, leer bastante y mantener equilibrio personal.',
    preguntasSugeridasMiniChat: [
      '¿Se necesita estudiar mucho sobre investigación y lectura?',
      '¿Solo se atiende en consultorio o también en empresas?',
    ],
  },
  C14: {
    riasecCodes: ['R', 'I', 'S'],
    visualTheme: createCareerTheme('health-botanical', {
      canvasBg: '#ECF4F6',
      accent: '#2B6E8C',
      accentSoft: '#CDE3EE',
      promptAtmosphere: 'crisp porcelain white, sky blue paper layers, soft coral accents',
      paperMotifs: ['stylized paper tooth model', 'precision dental mirror', 'bright smile arc'],
    }),
    resumenSimple:
      'Previenes y tratas problemas de salud bucal combinando conocimiento médico con destreza manual de alta precisión.',
    unDiaEnLaVida: [
      'Realizas evaluaciones dentales, limpiezas y procedimientos minuciosos en consultorio.',
      'Tranquilizas a pacientes nerviosos explicando cada paso de forma clara.',
      'Planificas tratamientos preventivos y estéticos cuidando higiene y detalle.',
    ],
    temasClaveSimple: [
      { titulo: 'Anatomía de cabeza y salud bucal', explicacion: 'Conocer tejidos, piezas dentales y prevención de infecciones.' },
      { titulo: 'Habilidad manual milimétrica', explicacion: 'Trabajar con instrumental fino y materiales de restauración.' },
      { titulo: 'Gestión de consultorio', explicacion: 'Organizar citas, bioseguridad y costos de materiales clínicos.' },
    ],
    guionResumenSol:
      'Odontología une ciencia de la salud con trabajo manual de gran precisión en espacios pequeños. Conoce su día a día y un detalle importante sobre sus costos.',
    guionDiaSol:
      'Imagina recibir a un paciente con dolor, identificar la causa en minutos y trabajar con pulso firme y calma para aliviarlo. Ten en cuenta al conversar en familia que los requisitos incluyen el costo de instrumental propio durante la carrera.',
    preguntasSugeridasMiniChat: [
      '¿Qué tan caro es el instrumental que menciona el registro?',
      '¿Qué habilidades del colegio ayudan aquí?',
    ],
  },
  C15: {
    riasecCodes: ['I', 'S'],
    visualTheme: createCareerTheme('health-botanical', {
      canvasBg: '#EFF5EC',
      accent: '#4A7C3A',
      accentSoft: '#D4E7CB',
      promptAtmosphere: 'fresh avocado green, warm lemon cream, terracotta bowl accents in paper',
      paperMotifs: ['layered fresh fruit bowl', 'measuring spoon', 'sports nutrition planner'],
    }),
    resumenSimple:
      'Diseñas planes de alimentación basados en ciencia para mejorar la salud, el rendimiento deportivo o la calidad alimentaria.',
    unDiaEnLaVida: [
      'Evalúas hábitos, metas y condiciones médicas de personas o deportistas.',
      'Armas planes de comida realistas adaptados al presupuesto y gustos locales.',
      'Supervisas calidad nutricional en clínicas, comedores o industria de alimentos.',
    ],
    temasClaveSimple: [
      { titulo: 'Biología de los alimentos y metabolismo', explicacion: 'Entender cómo usa el cuerpo cada nutriente en distintas etapas.' },
      { titulo: 'Nutrición clínica y deportiva', explicacion: 'Adaptar dietas tanto para recuperar salud como para entrenar mejor.' },
      { titulo: 'Educación alimentaria práctica', explicacion: 'Traducir ciencia nutricional a recetas cotidianas y accesibles.' },
    ],
    guionResumenSol:
      'Nutrición y Dietética mezcla ciencia, salud y vida cotidiana para ayudar a las personas a alimentarse mejor según su realidad. Escucha cómo transcurre una jornada.',
    guionDiaSol:
      'Imagina atender en la mañana a una deportista juvenil ajustando su energía para competir, y por la tarde diseñar menús saludables para un comedor escolar. Es una carrera cercana a la gente y con salidas más allá del consultorio.',
    preguntasSugeridasMiniChat: [
      '¿Solo se trabaja dando dietas para bajar de peso?',
      '¿Lleva bastante química y biología?',
    ],
  },
  C16: {
    riasecCodes: ['E', 'C', 'S'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F6F1E7',
      accent: '#7A541E',
      accentSoft: '#EAD9BC',
      promptAtmosphere: 'warm sand paper, deep forest green accents, brass-gold geometric layers',
      paperMotifs: ['layered office building blocks', 'strategy compass', 'teamwork table'],
    }),
    resumenSimple:
      'Aprendes a dirigir equipos, organizar finanzas, ventas y operaciones para hacer crecer proyectos o empresas.',
    unDiaEnLaVida: [
      'Revisas metas de ventas, gastos semanales y prioridades de tu equipo.',
      'Coordinas con áreas de marketing, finanzas y logística para resolver trabas.',
      'Analizas oportunidades para lanzar nuevos productos o mejorar el servicio.',
    ],
    temasClaveSimple: [
      { titulo: 'Visión general de una empresa', explicacion: 'Entender cómo se conectan finanzas, ventas, personas y operaciones.' },
      { titulo: 'Liderazgo y toma de decisiones', explicacion: 'Organizar equipos y negociar con clientes o proveedores.' },
      { titulo: 'Emprendimiento práctico', explicacion: 'Evaluar si una idea de negocio es sostenible con números reales.' },
    ],
    guionResumenSol:
      'Administración te da una caja de herramientas amplia para organizar personas, dinero y proyectos en casi cualquier sector. Conoce cómo se vive un día en esta carrera.',
    guionDiaSol:
      'Imagina empezar la mañana mirando cómo van los números del mes, reunirte con tu equipo para destrabar pedidos y decidir dónde invertir el presupuesto. Si te gusta liderar y tener panorama completo, revisa también su versión técnica.',
    preguntasSugeridasMiniChat: [
      '¿En qué se diferencia de Administración técnica de 3 años?',
      '¿Se necesitan muchos números o más comunicación?',
    ],
  },
  C17: {
    riasecCodes: ['C', 'E'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F3F1EA',
      accent: '#3E5C46',
      accentSoft: '#D1DFD4',
      promptAtmosphere: 'sage forest paper, crisp ledger cream, warm copper calculator buttons',
      paperMotifs: ['neatly stacked paper ledgers', 'balance scale', 'calculator tiles'],
    }),
    resumenSimple:
      'Ordenas los números reales de una organización, calculas impuestos y aseguras que las cuentas estén limpias y claras.',
    unDiaEnLaVida: [
      'Registras ingresos, gastos y planillas verificando que cada comprobante cuadre.',
      'Preparas declaraciones tributarias y reportes financieros confiables.',
      'Asesoras sobre costos y orden financiero para evitar multas o pérdidas.',
    ],
    temasClaveSimple: [
      { titulo: 'Orden financiero y estados contables', explicacion: 'Saber leer exactamente si un negocio gana dinero o tiene fugas.' },
      { titulo: 'Tributación y normas vigentes', explicacion: 'Aplicar reglas fiscales para que empresas y emprendedores estén en regla.' },
      { titulo: 'Auditoría y control', explicacion: 'Revisar cuentas con ojo crítico y ética profesional.' },
    ],
    guionResumenSol:
      'Contabilidad es el lenguaje ordenado del dinero en toda empresa: permite saber dónde está cada sol y tomar decisiones sin adivinar. Descubre cómo es su día a día.',
    guionDiaSol:
      'Imagina revisar las cuentas de un negocio, detectar gastos duplicados que nadie había notado y presentar un resumen claro para ordenar el mes. Es una carrera muy demandada y estable; compárala también con la ruta técnica de 3 años.',
    preguntasSugeridasMiniChat: [
      '¿Es muy distinta Contabilidad universitaria de la técnica?',
      '¿Hace falta ser rápido con cálculo mental o se usan programas?',
    ],
  },
  C18: {
    riasecCodes: ['I', 'C', 'E'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F4F0E9',
      accent: '#2B4C65',
      accentSoft: '#CEDBE5',
      promptAtmosphere: 'deep slate blue, warm parchment cream, amber trend line accents',
      paperMotifs: ['layered trend line mountain', 'coins and policy document', 'globe map'],
    }),
    resumenSimple:
      'Analizas por qué suben los precios, cómo funciona el empleo y qué impacto tienen las decisiones públicas y financieras.',
    unDiaEnLaVida: [
      'Analizas estadísticas económicas de sectores, bancos o regiones del país.',
      'Evalúas si una inversión o política pública beneficia a familias y empresas.',
      'Redactas informes claros con proyecciones para gerencias o entidades públicas.',
    ],
    temasClaveSimple: [
      { titulo: 'Cómo se mueven mercados y precios', explicacion: 'Entender inflación, tasas, empleo y comercio en la vida real.' },
      { titulo: 'Matemática y estadística para decidir', explicacion: 'Usar modelos cuantitativos para proyectar escenarios.' },
      { titulo: 'Análisis de políticas públicas y finanzas', explicacion: 'Conectar números con impacto social en el país.' },
    ],
    guionResumenSol:
      'Economía combina análisis de números con comprensión de la sociedad para explicar cómo circulan recursos, empleo y dinero. Escucha cómo es un día en esta profesión.',
    guionDiaSol:
      'Imagina leer noticias sobre el costo de alimentos, cruzar datos oficiales en tu computadora y explicar por qué cambia el mercado en tu región. Si te gusta analizar sociedad y números juntos, vale la pena explorar esta ficha.',
    preguntasSugeridasMiniChat: [
      '¿Qué diferencia hay entre Economía y Contabilidad?',
      '¿Lleva mucha matemática?',
    ],
  },
  C19: {
    riasecCodes: ['E', 'A', 'S'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F8EFE9',
      accent: '#C24D3A',
      accentSoft: '#F0CFC9',
      promptAtmosphere: 'coral terracotta, warm cream paper, bright mustard megaphone accent',
      paperMotifs: ['paper megaphone', 'social feed cards', 'target bullseye'],
    }),
    resumenSimple:
      'Investigas qué necesita la gente para crear campañas, marcas y experiencias que conecten con su público.',
    unDiaEnLaVida: [
      'Conversas o analizas encuestas para entender qué valoran distintos públicos.',
      'Diseñas campañas digitales o presenciales junto con creativos y diseñadores.',
      'Mides qué mensajes funcionaron mejor para ajustar presupuestos e ideas.',
    ],
    temasClaveSimple: [
      { titulo: 'Investigación de personas y mercados', explicacion: 'Escuchar hábitos reales antes de lanzar una idea.' },
      { titulo: 'Gestión de marca y mensajes', explicacion: 'Construir identidad clara y confiable para un producto o servicio.' },
      { titulo: 'Campañas digitales y métricas', explicacion: 'Probar anuncios, contenidos y analizar resultados concretos.' },
    ],
    guionResumenSol:
      'Marketing une creatividad con estrategia comercial: entiendes a las personas para contar el valor de un proyecto y medir resultados. Mira cómo se vive su rutina.',
    guionDiaSol:
      'Imagina analizar por la mañana qué contenido conectó mejor con jóvenes de tu ciudad y por la tarde proponer una campaña fresca junto al equipo de diseño. Ten presente que aquí la pensión mínima parte en S/ 700, y existe alternativa técnica.',
    preguntasSugeridasMiniChat: [
      '¿Por qué aquí el mínimo figura en S/ 700?',
      '¿En qué cambia frente a Marketing Digital técnico?',
    ],
  },
  C20: {
    riasecCodes: ['E', 'S', 'C'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#EEF2F5',
      accent: '#236477',
      accentSoft: '#CCE0E6',
      promptAtmosphere: 'ocean teal, kraft shipping paper, crisp white passport and map layers',
      paperMotifs: ['paper cargo ship and containers', 'world map layers', 'compass rose'],
    }),
    resumenSimple:
      'Conectas productos y empresas del Perú con mercados de otros países manejando acuerdos, idiomas y aduanas.',
    unDiaEnLaVida: [
      'Negocias en inglés o español con compradores y proveedores del extranjero.',
      'Coordinas permisos de exportación, rutas marítimas o aéreas y costos de aduana.',
      'Investigas tendencias de consumo fuera del país para productos locales.',
    ],
    temasClaveSimple: [
      { titulo: 'Comercio exterior y aduanas', explicacion: 'Aprender reglas, documentos y tiempos para importar o exportar sin trabas.' },
      { titulo: 'Idiomas y negociación intercultural', explicacion: 'Comunicarse con seguridad con personas de otras culturas.' },
      { titulo: 'Logística internacional y finanzas', explicacion: 'Calcular fletes, tipos de cambio y precios competitivos.' },
    ],
    guionResumenSol:
      'Negocios Internacionales es ideal si te atraen los idiomas, los negocios y conectar lo que produce tu región con el mundo. Conoce cómo es una jornada real.',
    guionDiaSol:
      'Imagina empezar el día en videollamada en inglés coordinando un envío de fruta peruana hacia Europa y luego revisar trámites aduaneros para que llegue a tiempo. Exige orden numérico y buen manejo de idiomas.',
    preguntasSugeridasMiniChat: [
      '¿Es indispensable saber inglés bien antes de entrar?',
      '¿Qué costos de pensión tiene esta carrera?',
    ],
  },
};
