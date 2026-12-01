import { createCareerTheme } from '@/domain/vocational/themes';
import type { CarreraEditorial } from '@/domain/vocational/types';

export type Bloque1Id =
  | 'C01' | 'C02' | 'C03' | 'C04' | 'C05'
  | 'C06' | 'C07' | 'C08' | 'C09' | 'C10';

export const EDITORIAL_BLOQUE_1: Record<Bloque1Id, CarreraEditorial> = {
  C01: {
    riasecCodes: ['I', 'R', 'C'],
    visualTheme: createCareerTheme('tech-blueprint', {
      accent: '#235789',
      accentSoft: '#D1E3F4',
      promptAtmosphere: 'deep blueprint navy, crisp white paper, soft sky-blue layers',
      paperMotifs: ['connected server blocks', 'laptop diorama', 'glowing flowchart cards'],
    }),
    resumenSimple:
      'Diseñas y ordenas la tecnología completa de una empresa: desde sus sistemas internos hasta cómo trabajan en equipo sus áreas digitales.',
    unDiaEnLaVida: [
      'Revisas qué proceso de una empresa está lento o falla y propones cómo mejorarlo con software.',
      'Coordinas con programadores y usuarios para asegurarte de que el sistema resuelva el problema real.',
      'Analizas seguridad, costos y tiempos antes de lanzar una nueva herramienta digital.',
    ],
    temasClaveSimple: [
      { titulo: 'Cómo funcionan los sistemas por dentro', explicacion: 'Entender redes, bases de datos y cómo se conectan distintas aplicaciones.' },
      { titulo: 'Resolver problemas con lógica', explicacion: 'Dividir un problema grande en pasos claros que una computadora pueda ejecutar.' },
      { titulo: 'Gestión de proyectos digitales', explicacion: 'Organizar equipos, plazos y presupuestos para entregar tecnología útil.' },
    ],
    guionResumenSol:
      'En Ingeniería de Sistemas conectas tecnología con soluciones reales para empresas. No solo programas: organizas cómo viajan los datos y cómo trabajan los equipos. Explora cómo se vive un día normal.',
    guionDiaSol:
      'Imagina llegar en la mañana y detectar por qué una tienda online tarda demasiado en cobrar. Conversas con el equipo, revisas el mapa del sistema y encuentras el cuello de botella. Si te gusta ordenar piezas complejas, esta ruta puede interesarte.',
    preguntasSugeridasMiniChat: [
      '¿Cuál es la diferencia con Ingeniería de Software?',
      '¿Necesito ser un genio en matemática para empezar?',
    ],
  },
  C02: {
    riasecCodes: ['I', 'C'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#EEF2F7',
      accent: '#3A4F9E',
      accentSoft: '#D7DDF5',
      promptAtmosphere: 'indigo paper layers, warm cream graphs, coral accent bars',
      paperMotifs: ['layered 3D bar charts', 'magnifying glass over data cards', 'matrix grid'],
    }),
    resumenSimple:
      'Conviertes millones de datos sueltos en respuestas claras para tomar mejores decisiones en salud, negocios o ciudades.',
    unDiaEnLaVida: [
      'Limpias tablas enormes de datos reales para quitar errores o información repetida.',
      'Creas gráficos y modelos que predicen tendencias, como demanda de productos o alertas tempranas.',
      'Explicas en palabras simples qué descubrieron los datos para que otras áreas actúen.',
    ],
    temasClaveSimple: [
      { titulo: 'Estadística aplicada a casos reales', explicacion: 'Aprender a detectar patrones verdaderos y no confundir coincidencias.' },
      { titulo: 'Programación para analizar información', explicacion: 'Usar código para procesar miles de filas en segundos.' },
      { titulo: 'Visualización clara de hallazgos', explicacion: 'Contar historias comprensibles usando gráficos limpios.' },
    ],
    guionResumenSol:
      'Ciencia de Datos es como ser detective de la información: buscas pistas escondidas entre miles de números para ayudar a decidir mejor. Descubre cómo es su trabajo diario.',
    guionDiaSol:
      'Imagina abrir tu pantalla y descubrir por qué bajan las ventas en una ciudad o cómo mejorar rutas de ambulancias. Pruebas un modelo, comparas resultados y presentas gráficos claros al equipo. Si te da curiosidad investigar patrones, vale la pena mirarla.',
    preguntasSugeridasMiniChat: [
      '¿Qué tanto se programa en Ciencia de Datos?',
      '¿En qué sectores se trabaja además de tecnología?',
    ],
  },
  C03: {
    riasecCodes: ['I', 'R', 'A'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#ECF4F6',
      accent: '#1B6B7A',
      accentSoft: '#CBE8EE',
      promptAtmosphere: 'teal paper layers, crisp white screens, warm amber highlight tabs',
      paperMotifs: ['mobile app screen frames', 'interlocking code puzzle pieces', 'bug-fix wrench'],
    }),
    resumenSimple:
      'Construyes aplicaciones web y móviles desde cero cuidando que sean rápidas, seguras y fáciles de usar.',
    unDiaEnLaVida: [
      'Escribes código para crear nuevas pantallas o funciones de una aplicación.',
      'Pruebas qué pasa si miles de personas usan la app al mismo tiempo y corriges fallos.',
      'Trabajas en equipo revisando código para mantener la calidad del producto.',
    ],
    temasClaveSimple: [
      { titulo: 'Construcción de aplicaciones reales', explicacion: 'Crear desde la parte visual que toca el usuario hasta la lógica del servidor.' },
      { titulo: 'Calidad y pruebas automáticas', explicacion: 'Asegurar que la app no se rompa cuando recibe cambios nuevos.' },
      { titulo: 'Arquitectura de software', explicacion: 'Diseñar proyectos ordenados que puedan crecer sin volverse un caos.' },
    ],
    guionResumenSol:
      'Si alguna vez pensaste en crear tus propias apps, juegos o plataformas web, Ingeniería de Software se enfoca justo en construir productos digitales de calidad. Escucha cómo es un día en esta carrera.',
    guionDiaSol:
      'Imagina empezar el día probando una nueva pantalla para una app educativa. Detectas un error, lo resuelves en equipo y lanzas la mejora para miles de estudiantes. Si disfrutas crear herramientas desde cero, puedes compararla con opciones técnicas más cortas.',
    preguntasSugeridasMiniChat: [
      '¿Por qué aquí la pensión mínima empieza en S/ 900?',
      '¿Qué ventaja tiene frente a Desarrollo de Software técnico?',
    ],
  },
  C04: {
    riasecCodes: ['I', 'R', 'C'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#ECEFF4',
      accent: '#2D3A6E',
      accentSoft: '#D2D8EC',
      promptAtmosphere: 'slate charcoal paper, cobalt shield layers, subtle mint-green indicator dots',
      paperMotifs: ['layered paper padlock', 'digital shield', 'network defense nodes'],
    }),
    resumenSimple:
      'Proteges redes, aplicaciones y datos personales frente a ataques digitales, robos de información y estafas en línea.',
    unDiaEnLaVida: [
      'Buscas puntos débiles en sistemas antes de que un atacante los aproveche.',
      'Monitoreas alertas sospechosas en redes o cuentas de usuarios.',
      'Redactas protocolos claros para que las personas trabajen de forma segura.',
    ],
    temasClaveSimple: [
      { titulo: 'Cómo piensan los ataques digitales', explicacion: 'Entender vulnerabilidades para saber cómo cerrar la puerta a tiempo.' },
      { titulo: 'Redes y sistemas protegidos', explicacion: 'Configurar accesos, cifrado y defensas en servidores.' },
      { titulo: 'Respuesta ante incidentes', explicacion: 'Actuar con calma y método cuando ocurre una alerta de seguridad.' },
    ],
    guionResumenSol:
      'En Ciberseguridad cuidas que la información de personas, bancos u hospitales esté a salvo de ataques digitales. Es una mezcla de investigación, lógica y prevención. Mira cómo se vive el día a día.',
    guionDiaSol:
      'Imagina revisar una red corporativa buscando grietas escondidas, como un guardián digital. Simulas un intento de intrusión controlado, documentas el fallo y ayudas a repararlo antes de que sea real. Ideal para mentes curiosas y detallistas.',
    preguntasSugeridasMiniChat: [
      '¿Se necesita saber programar antes de ingresar?',
      '¿Hay campo laboral en Perú para Ciberseguridad?',
    ],
  },
  C05: {
    riasecCodes: ['R', 'I'],
    visualTheme: createCareerTheme('engineering-kraft', {
      canvasBg: '#F2EFE8',
      accent: '#9A4B2C',
      accentSoft: '#EBD1C5',
      promptAtmosphere: 'warm kraft paper, copper foil paper accents, forest slate circuit board',
      paperMotifs: ['paper circuit board traces', 'robotic arm silhouette', 'microchip stack'],
    }),
    resumenSimple:
      'Diseñas placas electrónicas, sensores y sistemas robóticos que conectan el mundo físico con el control digital.',
    unDiaEnLaVida: [
      'Diseñas y pruebas circuitos en mesa de trabajo usando sensores y microcontroladores.',
      'Programas placas para que un brazo robótico o antena responda con precisión.',
      'Diagnosticas fallos eléctricos en equipos de telecomunicaciones o automatización.',
    ],
    temasClaveSimple: [
      { titulo: 'Circuitos y sensores reales', explicacion: 'Cómo medir señales eléctricas y convertirlas en acciones físicas.' },
      { titulo: 'Robótica y control automático', explicacion: 'Hacer que motores y dispositivos se muevan sin intervención manual constante.' },
      { titulo: 'Telecomunicaciones', explicacion: 'Entender cómo viajan señales por antenas, fibra óptica y redes.' },
    ],
    guionResumenSol:
      'Ingeniería Electrónica une física, circuitos y programación para dar vida a sensores, robots y sistemas de comunicación. Explora cómo transcurre una jornada real.',
    guionDiaSol:
      'Imagina conectar sensores a una maqueta automatizada, medir voltajes y ajustar el código hasta que todo responda en milisegundos. Combinas manos en el taller con análisis en computadora. Revisa también cómo se compara con opciones técnicas.',
    preguntasSugeridasMiniChat: [
      '¿Qué diferencia hay con Electrónica Industrial técnica?',
      '¿Qué tan práctica es la carrera durante los estudios?',
    ],
  },
  C06: {
    riasecCodes: ['E', 'I', 'C'],
    visualTheme: createCareerTheme('engineering-kraft', {
      canvasBg: '#F4F0E8',
      accent: '#B05D27',
      accentSoft: '#EFE0C9',
      promptAtmosphere: 'warm ochre, terracotta and sage paper layers representing organized workflows',
      paperMotifs: ['interlocking process gears', 'warehouse logistics blocks', 'quality clipboard'],
    }),
    resumenSimple:
      'Optimizas cómo funcionan fábricas, hospitales o empresas de servicios para ahorrar tiempo, costos y esfuerzo humano.',
    unDiaEnLaVida: [
      'Mides tiempos en una línea de producción o servicio para eliminar demoras.',
      'Coordinas compras, inventarios y logística para que nada falte ni sobre.',
      'Lideras mejoras junto con operarios y gerencia usando datos concretos.',
    ],
    temasClaveSimple: [
      { titulo: 'Mejora continua de procesos', explicacion: 'Detectar pasos repetidos o cuellos de botella en cualquier operación.' },
      { titulo: 'Logística y cadena de suministro', explicacion: 'Planificar cómo llegan materiales y productos a tiempo.' },
      { titulo: 'Gestión de costos y personas', explicacion: 'Tomar decisiones equilibrando eficiencia, seguridad y presupuesto.' },
    ],
    guionResumenSol:
      'Ingeniería Industrial conecta ingeniería con negocios: ordenas procesos, recursos y equipos para que una organización funcione mejor. Escucha cómo es un día en la práctica.',
    guionDiaSol:
      'Imagina recorrer una planta de alimentos observando dónde se traba el empaque. Tomas tiempos, conversas con el equipo y rediseñas el flujo para reducir desperdicios. Si te gusta organizar y mejorar cómo funcionan las cosas, explora esta ficha.',
    preguntasSugeridasMiniChat: [
      '¿Es más de oficina o de planta?',
      '¿En qué se diferencia de Administración?',
    ],
  },
  C07: {
    riasecCodes: ['R', 'I', 'C'],
    visualTheme: createCareerTheme('engineering-kraft', {
      canvasBg: '#F3ECE4',
      accent: '#A64B32',
      accentSoft: '#EAD0C6',
      promptAtmosphere: 'sandstone beige, terracotta brick paper, crisp slate structural lines',
      paperMotifs: ['layered paper bridge', 'architectural blueprint roll', 'safety helmet'],
    }),
    resumenSimple:
      'Calculas, diseñas y supervisas obras reales como edificios, puentes, carreteras y sistemas de agua seguros.',
    unDiaEnLaVida: [
      'Revisas planos estructurales y calculas qué materiales resisten mejor sismos y peso.',
      'Visitas obra con casco para verificar avances, mezclas y seguridad del personal.',
      'Controlas cronogramas y presupuestos para que el proyecto avance sin retrasos.',
    ],
    temasClaveSimple: [
      { titulo: 'Estructuras y resistencia antisísmica', explicacion: 'Diseñar edificaciones seguras pensando en la geografía del Perú.' },
      { titulo: 'Hidráulica, suelos y carreteras', explicacion: 'Estudiar el terreno y el agua antes de construir cualquier obra.' },
      { titulo: 'Gestión de obras reales', explicacion: 'Calcular materiales, costos y supervisión en campo.' },
    ],
    guionResumenSol:
      'Ingeniería Civil transforma planos en puentes, viviendas y obras seguras para la comunidad, combinando cálculo técnico y trabajo en terreno. Conoce cómo se vive un día en obra.',
    guionDiaSol:
      'Imagina alternar mañanas revisando cálculos estructurales y tardes en obra verificando columnas y avances junto al equipo técnico. Ver crecer una construcción desde el plano hasta la realidad exige precisión y trabajo en equipo.',
    preguntasSugeridasMiniChat: [
      '¿En qué se diferencia de Arquitectura?',
      '¿Hay mucho trabajo de campo fuera de oficina?',
    ],
  },
  C08: {
    riasecCodes: ['R', 'I'],
    visualTheme: createCareerTheme('engineering-kraft', {
      canvasBg: '#EFECE8',
      accent: '#6E4C3E',
      accentSoft: '#DED5CF',
      promptAtmosphere: 'kraft brown, brushed slate grey paper, warm copper mechanical highlights',
      paperMotifs: ['paper turbine blades', 'caliper and gears', '3D mechanical CAD frame'],
    }),
    resumenSimple:
      'Diseñas, mantienes y mejoras máquinas, motores, sistemas de energía y mecanismos industriales.',
    unDiaEnLaVida: [
      'Modelas piezas mecánicas en computadora evaluando fuerza, calor y desgaste.',
      'Supervisas el mantenimiento preventivo de máquinas industriales o turbinas.',
      'Investigas soluciones para consumir menos energía en procesos productivos.',
    ],
    temasClaveSimple: [
      { titulo: 'Física aplicada al movimiento y calor', explicacion: 'Cómo se comportan fuerzas, fluidos y motores bajo esfuerzo.' },
      { titulo: 'Diseño de piezas y mecanismos', explicacion: 'Crear prototipos resistentes con tolerancias exactas.' },
      { titulo: 'Energía y mantenimiento industrial', explicacion: 'Mantener operando plantas, sistemas térmicos y equipos pesados.' },
    ],
    guionResumenSol:
      'Ingeniería Mecánica es para quienes disfrutan entender cómo se mueven las máquinas, por qué fallan y cómo diseñar piezas más eficientes. Descubre un día típico.',
    guionDiaSol:
      'Imagina analizar la vibración de una bomba industrial, ajustar el diseño de una pieza en pantalla y comprobar en taller que vuelva a girar sin fallos. Es una carrera muy tangible entre diseño, física y mantenimiento.',
    preguntasSugeridasMiniChat: [
      '¿Qué diferencia tiene con Mecatrónica Automotriz?',
      '¿Dónde trabajan los ingenieros mecánicos en Perú?',
    ],
  },
  C09: {
    riasecCodes: ['I', 'R', 'S'],
    visualTheme: createCareerTheme('engineering-kraft', {
      canvasBg: '#ECF3EC',
      accent: '#3B6E4C',
      accentSoft: '#CEE3D3',
      promptAtmosphere: 'moss green, river blue, natural kraft paper layers representing ecosystems',
      paperMotifs: ['layered mountain forest', 'water testing vial', 'clean wind turbine'],
    }),
    resumenSimple:
      'Evalúas el impacto en agua, aire y suelo para diseñar soluciones que cuiden ecosistemas y cumplan normas ambientales.',
    unDiaEnLaVida: [
      'Tomas muestras de agua o suelo en campo para medir calidad y posibles contaminantes.',
      'Propones sistemas de reciclaje, tratamiento de agua o reducción de emisiones.',
      'Elaboras informes técnicos para que proyectos cumplan leyes ambientales.',
    ],
    temasClaveSimple: [
      { titulo: 'Química y biología del entorno', explicacion: 'Entender cómo interactúan agua, aire, suelo y seres vivos.' },
      { titulo: 'Tratamiento de agua y residuos', explicacion: 'Diseñar procesos concretos para limpiar y reutilizar recursos.' },
      { titulo: 'Evaluación y fiscalización ambiental', explicacion: 'Medir riesgos antes de aprobar obras o actividades productivas.' },
    ],
    guionResumenSol:
      'En Ingeniería Ambiental usas ciencia e ingeniería para proteger el agua, el aire y los ecosistemas mientras buscas soluciones sostenibles. Escucha cómo transcurre un día en esta carrera.',
    guionDiaSol:
      'Imagina salir temprano a monitorear la calidad del agua de un río, analizar los datos en laboratorio y redactar recomendaciones prácticas para una comunidad o empresa. Combina naturaleza, investigación y gestión.',
    preguntasSugeridasMiniChat: [
      '¿Se hace bastante trabajo fuera de la ciudad?',
      '¿Qué cursos del colegio ayudan más aquí?',
    ],
  },
  C10: {
    riasecCodes: ['R', 'I', 'E'],
    visualTheme: createCareerTheme('engineering-kraft', {
      canvasBg: '#F2ECE4',
      accent: '#8E4A25',
      accentSoft: '#E6D0C0',
      promptAtmosphere: 'terracotta mineral, copper ochre, basalt grey stratified rock layers in paper',
      paperMotifs: ['stratified rock mountain layers', 'safety helmet with lamp', 'mine tunnel arch'],
    }),
    resumenSimple:
      'Planificas la extracción segura y eficiente de minerales cuidando la estabilidad del terreno, la seguridad y el entorno.',
    unDiaEnLaVida: [
      'Planificas en mapas 3D cómo avanzar en una operación minera con seguridad.',
      'Verificas protocolos de ventilación, estabilidad de rocas y salud ocupacional en campo.',
      'Coordinas equipos grandes de maquinaria y operaciones bajo estándares exigentes.',
    ],
    temasClaveSimple: [
      { titulo: 'Geología y mecánica de rocas', explicacion: 'Entender cómo se comporta el terreno antes de perforar o excavar.' },
      { titulo: 'Seguridad y operaciones en altura', explicacion: 'Priorizar controles médicos, protocolos y trabajo seguro en campamento.' },
      { titulo: 'Planeamiento minero', explicacion: 'Organizar recursos, costos y logística en operaciones complejas.' },
    ],
    guionResumenSol:
      'Ingeniería de Minas combina geología, planificación y liderazgo en campo para operar proyectos mineros con altos estándares de seguridad. Conoce cómo es un día en operación.',
    guionDiaSol:
      'Imagina revisar mapas del subsuelo antes de una jornada en campamento, verificar que todo el equipo cumpla las medidas de seguridad y coordinar operaciones en terreno. Ten en cuenta que suele implicar viajar y examen médico para prácticas.',
    preguntasSugeridasMiniChat: [
      '¿Por qué pide examen médico para prácticas?',
      '¿Cómo es el ritmo de trabajo en campamento?',
    ],
  },
};
