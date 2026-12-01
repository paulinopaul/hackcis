import { createCareerTheme } from '@/domain/vocational/themes';
import type { CarreraEditorial } from '@/domain/vocational/types';

export type Bloque4Id =
  | 'C31' | 'C32' | 'C33' | 'C34' | 'C35'
  | 'C36' | 'C37' | 'C38' | 'C39' | 'C40';

export const EDITORIAL_BLOQUE_4: Record<Bloque4Id, CarreraEditorial> = {
  C31: {
    riasecCodes: ['R', 'I'],
    visualTheme: createCareerTheme('industry-workshop', {
      canvasBg: '#ECEFF3',
      accent: '#2D5978',
      accentSoft: '#CCDAE6',
      promptAtmosphere: 'steel blue paper, brushed silver-grey layers, warm safety amber indicator lights',
      paperMotifs: ['industrial control panel', 'robotic conveyor arm', 'sensor module'],
    }),
    resumenSimple:
      'Programa técnico de 3 años para instalar, programar y mantener máquinas automatizadas y sensores en fábricas e industria.',
    unDiaEnLaVida: [
      'Revisas tableros de control y sensores en líneas de producción automatizadas.',
      'Programas controladores para que máquinas empaquen, midan o clasifiquen solas.',
      'Diagnosticas fallas eléctricas o electrónicas para evitar paradas de planta.',
    ],
    temasClaveSimple: [
      { titulo: 'Automatización y control industrial', explicacion: 'Hacer que una cadena de máquinas trabaje coordinada y segura.' },
      { titulo: 'Instrumentación y sensores', explicacion: 'Calibrar equipos que miden temperatura, presión o movimiento.' },
      { titulo: 'Mantenimiento en planta real', explicacion: 'Detectar fallas rápido usando planos y herramientas de medición.' },
    ],
    guionResumenSol:
      'Electrónica y Automatización Industrial forma especialistas técnicos en 3 años para hacer funcionar robots, sensores y máquinas modernas en fábricas. Escucha un día en planta.',
    guionDiaSol:
      'Imagina llegar a una planta, revisar por qué un sensor detuvo la faja transportadora, calibrar el tablero y ver toda la línea arrancar con precisión. Es muy práctica y con salida directa a industria.',
    preguntasSugeridasMiniChat: [
      '¿En qué se diferencia de Ingeniería Electrónica?',
      '¿Se trabaja con máquinas grandes desde los estudios?',
    ],
  },
  C32: {
    riasecCodes: ['R', 'I'],
    visualTheme: createCareerTheme('industry-workshop', {
      canvasBg: '#EEF0F2',
      accent: '#B34D28',
      accentSoft: '#EBD0C6',
      promptAtmosphere: 'charcoal workshop paper, terracotta-red car silhouette, brushed steel tools',
      paperMotifs: ['layered paper car chassis', 'diagnostic scanner tablet', 'gear and wrench'],
    }),
    resumenSimple:
      'Diagnosticas y reparas vehículos modernos combinando mecánica, electricidad automotriz y escáneres electrónicos.',
    unDiaEnLaVida: [
      'Conectas escáneres electrónicos para descubrir fallas invisibles en motores modernos.',
      'Reparas sistemas de frenos, transmisión, sensores o inyección con precisión.',
      'Pruebas el vehículo y explicas claramente al dueño qué mantenimiento necesita.',
    ],
    temasClaveSimple: [
      { titulo: 'Mecánica y sistemas del vehículo', explicacion: 'Entender motor, frenos, suspensión y transmisión de forma práctica.' },
      { titulo: 'Electrónica y diagnóstico digital', explicacion: 'Leer computadoras a bordo de autos, camionetas o flotas.' },
      { titulo: 'Seguridad y taller profesional', explicacion: 'Trabajar con orden técnico en concesionarios o talleres propios.' },
    ],
    guionResumenSol:
      'Mecatrónica Automotriz va mucho más allá de la mecánica tradicional: en 3 años aprendes a diagnosticar autos modernos con herramientas electrónicas y precisión de taller.',
    guionDiaSol:
      'Imagina conectar un escáner a una camioneta con falla en el tablero, interpretar el código junto con la revisión mecánica y dejarla rodando segura. Es una opción técnica concreta con salida rápida.',
    preguntasSugeridasMiniChat: [
      '¿Pesa mucho tener notas bajas en letras para esta carrera?',
      '¿Dónde trabajan además de talleres pequeños?',
    ],
  },
  C33: {
    riasecCodes: ['R', 'C'],
    visualTheme: createCareerTheme('industry-workshop', {
      canvasBg: '#F0F1EE',
      accent: '#C47B1B',
      accentSoft: '#EFE0BE',
      promptAtmosphere: 'industrial slate paper, bright amber-gold lightning accents, clean kraft boards',
      paperMotifs: ['electrical distribution panel', 'insulated pliers', 'power transformer block'],
    }),
    resumenSimple:
      'Instalas, mantienes y proteges sistemas eléctricos de alta demanda en edificios, talleres, plantas y proyectos de energía.',
    unDiaEnLaVida: [
      'Armas tableros eléctricos siguiendo normas estrictas de seguridad.',
      'Mides cargas y detectas cortocircuitos o fallas de aislamiento en instalaciones.',
      'Participas en mantenimiento de motores eléctricos y sistemas de energía.',
    ],
    temasClaveSimple: [
      { titulo: 'Instalaciones eléctricas seguras', explicacion: 'Leer planos eléctricos y evitar riesgos para personas y equipos.' },
      { titulo: 'Motores y potencia industrial', explicacion: 'Trabajar con equipos que alimentan talleres y edificios.' },
      { titulo: 'Mantenimiento preventivo', explicacion: 'Revisar conexiones antes de que ocurran fallos costosos.' },
    ],
    guionResumenSol:
      'Electricidad Industrial te capacita en 3 años en instalaciones seguras, motores y energía con trabajo manual de alta precisión y fuerte demanda en todo el país.',
    guionDiaSol:
      'Imagina revisar un tablero principal antes de encender una planta, verificar cada medición con tu multímetro y entregar una instalación limpia y segura. Tiene pensiones accesibles y demanda constante.',
    preguntasSugeridasMiniChat: [
      '¿Se necesita matemática avanzada para empezar?',
      '¿Cuánto cuesta aproximadamente al mes?',
    ],
  },
  C34: {
    riasecCodes: ['S', 'R'],
    visualTheme: createCareerTheme('health-botanical', {
      canvasBg: '#EDF5F1',
      accent: '#277564',
      accentSoft: '#C9E5DD',
      promptAtmosphere: 'soft mint hospital paper, warm cream layers, gentle coral care badge',
      paperMotifs: ['first aid cross cushion', 'blood pressure cuff', 'caring clinic scene'],
    }),
    resumenSimple:
      'Programa técnico de 3 años enfocado en asistencia directa al paciente, control básico de salud y apoyo en clínicas y postas.',
    unDiaEnLaVida: [
      'Recibes pacientes, tomas presión, temperatura y preparas material clínico.',
      'Asistes al equipo de enfermería y medicina en cuidados diarios y comodidad.',
      'Apoyas campañas comunitarias de prevención y vacunación.',
    ],
    temasClaveSimple: [
      { titulo: 'Cuidado básico y trato cercano', explicacion: 'Atender a pacientes con calma, higiene y empatía.' },
      { titulo: 'Bioseguridad y asistencia clínica', explicacion: 'Manejar materiales estériles y apoyar procedimientos diarios.' },
      { titulo: 'Salud comunitaria en postas', explicacion: 'Trabajar cerca de tu barrio o ciudad en prevención.' },
    ],
    guionResumenSol:
      'Enfermería Técnica te permite ingresar en 3 años al mundo de la salud con pensión accesible, cuidando pacientes en clínicas, postas y campañas comunitarias.',
    guionDiaSol:
      'Imagina empezar tu turno preparando el área de atención en una posta local, recibir con calidez a adultos mayores y apoyar al equipo de salud durante la jornada. También requiere examen médico para prácticas.',
    preguntasSugeridasMiniChat: [
      '¿En qué se diferencia de Enfermería universitaria de 5 años?',
      '¿Puedo estudiar luego la carrera universitaria si quiero?',
    ],
  },
  C35: {
    riasecCodes: ['A', 'R', 'E'],
    visualTheme: createCareerTheme('hospitality-sunlit', {
      canvasBg: '#F8F1E7',
      accent: '#C95A2B',
      accentSoft: '#F3D6C6',
      promptAtmosphere: 'warm saffron cream, terracotta ceramic tones, fresh herb green paper accents',
      paperMotifs: ['layered chef pot and ladle', 'fresh herb sprigs', 'plated gourmet dish'],
    }),
    resumenSimple:
      'Combinas técnica culinaria, creatividad e higiene para trabajar en cocinas profesionales, pastelería o emprender tu propio negocio.',
    unDiaEnLaVida: [
      'Organizas ingredientes, tiempos de cocción y limpieza antes del servicio.',
      'Creas platos o postres cuidando sabor, textura y presentación.',
      'Calculas costos de insumos para que una cocina o emprendimiento sea rentable.',
    ],
    temasClaveSimple: [
      { titulo: 'Técnicas de cocina y pastelería', explicacion: 'Dominar cortes, cocciones y bases para crear recetas propias.' },
      { titulo: 'Higiene, costos e insumos', explicacion: 'Administrar compras y mermas para no perder dinero en cocina.' },
      { titulo: 'Ritmo de trabajo en brigada', explicacion: 'Coordinar bajo presión cuando llegan decenas de pedidos.' },
    ],
    guionResumenSol:
      'Gastronomía dura 3 años y une creatividad con oficio práctico en cocina, pastelería o negocio propio. Conoce cómo se vive por dentro y qué costos extra considerar.',
    guionDiaSol:
      'Imagina preparar la cocina desde temprano entre aromas de especias, coordinar tiempos exactos con tu brigada y ver salir cada plato impecable. Al conversar en familia, recuerda contemplar el costo adicional de insumos y uniforme.',
    preguntasSugeridasMiniChat: [
      '¿Qué gastos extra hay además de la pensión?',
      '¿Enseña también a manejar un negocio propio de comida?',
    ],
  },
  C36: {
    riasecCodes: ['E', 'C'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F5F1E8',
      accent: '#7A5B26',
      accentSoft: '#EBDDC0',
      promptAtmosphere: 'warm linen cream, olive slate paper, brass folder clip accents',
      paperMotifs: ['organized desk folders', 'small shop storefront', 'sales chart card'],
    }),
    resumenSimple:
      'Programa práctico de 3 años para apoyar la gestión diaria de ventas, clientes, caja y operaciones o impulsar un negocio familiar.',
    unDiaEnLaVida: [
      'Organizas documentos, facturas, proveedores y seguimiento de clientes.',
      'Apoyas reportes semanales de ventas y control básico de gastos.',
      'Coordinas tareas operativas para que un comercio o pyme funcione en orden.',
    ],
    temasClaveSimple: [
      { titulo: 'Gestión práctica de pymes', explicacion: 'Ordenar compras, precios y atención al cliente en negocios reales.' },
      { titulo: 'Asistencia administrativa y ventas', explicacion: 'Manejar herramientas de oficina, facturación y seguimiento comercial.' },
      { titulo: 'Bases para emprender', explicacion: 'Estructurar cuentas claras antes de invertir en un negocio propio.' },
    ],
    guionResumenSol:
      'Administración de Empresas técnica te prepara en 3 años y con menor inversión para trabajar en áreas comerciales o profesionalizar un emprendimiento familiar.',
    guionDiaSol:
      'Imagina llegar a una empresa en crecimiento, ordenar los pedidos de la semana, cerrar acuerdos con proveedores y revisar los números de ventas del día. Es una ruta directa entre estudio y trabajo.',
    preguntasSugeridasMiniChat: [
      '¿Se puede trabajar mientras se estudia esta carrera?',
      '¿Qué diferencia práctica tiene con Administración de 5 años?',
    ],
  },
  C37: {
    riasecCodes: ['C', 'E'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F2F1EA',
      accent: '#42634B',
      accentSoft: '#D3E2D7',
      promptAtmosphere: 'sage paper folders, clean ivory ledger sheets, warm ochre stamp accent',
      paperMotifs: ['receipts and ledger binder', 'payroll checklist', 'abacus or keypad'],
    }),
    resumenSimple:
      'En 3 años aprendes a llevar caja, planillas, boletas y apoyo contable preciso para empresas y estudios contables.',
    unDiaEnLaVida: [
      'Registras boletas, facturas y movimientos diarios de caja sin descuadres.',
      'Calculas planillas de sueldos y apoyas declaraciones mensuales.',
      'Mantienes ordenada la documentación financiera para auditorías.',
    ],
    temasClaveSimple: [
      { titulo: 'Registro contable y caja diaria', explicacion: 'Dominar software y control de comprobantes reales.' },
      { titulo: 'Planillas y obligaciones laborales', explicacion: 'Calcular pagos, descuentos y beneficios con exactitud.' },
      { titulo: 'Apoyo tributario práctico', explicacion: 'Preparar información ordenada para declaraciones puntuales.' },
    ],
    guionResumenSol:
      'Contabilidad técnica es una opción de 3 años y pensión accesible si te gusta el orden, los números claros y trabajar pronto en áreas administrativas.',
    guionDiaSol:
      'Imagina cerrar la caja y las planillas del mes dejando cada cifra cuadrada al céntimo, ayudando a que todo el equipo cobre a tiempo y la empresa esté en orden. Muy buscada en todo tipo de negocios.',
    preguntasSugeridasMiniChat: [
      '¿Puedo trabajar como asistente contable antes de terminar?',
      '¿Qué pasa si quiero luego sacar título universitario?',
    ],
  },
  C38: {
    riasecCodes: ['C', 'E', 'R'],
    visualTheme: createCareerTheme('business-editorial', {
      canvasBg: '#F2EFE9',
      accent: '#5C5438',
      accentSoft: '#E2DDD0',
      promptAtmosphere: 'cardboard kraft tones, slate blue delivery route lines, warm amber parcel tags',
      paperMotifs: ['stacked shipping boxes', 'route map pins', 'inventory barcode scanner'],
    }),
    resumenSimple:
      'Coordinas almacenes, compras, inventarios y rutas de despacho para que los productos lleguen al lugar correcto a tiempo.',
    unDiaEnLaVida: [
      'Controlas entradas y salidas de mercadería en almacén sin quiebres de stock.',
      'Planificas rutas de reparto y horarios de entrega optimizando costos.',
      'Negocias con proveedores para reponer materiales antes de que falten.',
    ],
    temasClaveSimple: [
      { titulo: 'Control de inventarios y almacenes', explicacion: 'Organizar miles de productos para encontrarlos rápido y sin pérdidas.' },
      { titulo: 'Compras y abastecimiento', explicacion: 'Elegir proveedores confiables y comparar tiempos de entrega.' },
      { titulo: 'Despacho y transporte', explicacion: 'Coordinar entregas diarias resolviendo imprevistos en ruta.' },
    ],
    guionResumenSol:
      'Logística y Operaciones dura 3 años y es el corazón detrás de cada compra que llega a tiempo a una tienda o casa. Descubre cómo es su día a día.',
    guionDiaSol:
      'Imagina coordinar desde temprano la salida de pedidos de un centro de distribución, resolver un retraso en ruta y mantener el almacén ordenado sin faltantes. Ideal si te gusta organizar y resolver problemas concretos.',
    preguntasSugeridasMiniChat: [
      '¿Es un trabajo activo en almacén o de computadora?',
      '¿Tiene salida laboral en ciudades fuera de Lima?',
    ],
  },
  C39: {
    riasecCodes: ['A', 'E'],
    visualTheme: createCareerTheme('creative-collage', {
      canvasBg: '#F8EFF0',
      accent: '#C4455E',
      accentSoft: '#F3CFD6',
      promptAtmosphere: 'pop coral pink, sunny marigold yellow, crisp off-white content cards in paper',
      paperMotifs: ['smartphone social frame', 'camera lens', 'analytics spark arrow'],
    }),
    resumenSimple:
      'Programa técnico de 3 años para crear contenidos, manejar redes sociales y lanzar campañas digitales medibles para marcas.',
    unDiaEnLaVida: [
      'Planificas calendarios de contenido visual y videos cortos para redes.',
      'Configuras anuncios digitales segmentados para llegar al público indicado.',
      'Revisas métricas de alcance y clics para mejorar la siguiente campaña.',
    ],
    temasClaveSimple: [
      { titulo: 'Creación de contenido visual y copy', explicacion: 'Escribir y diseñar piezas breves que capten atención real.' },
      { titulo: 'Gestión de redes y comunidades', explicacion: 'Responder, conversar y construir confianza alrededor de una marca.' },
      { titulo: 'Pauta digital y analítica básica', explicacion: 'Entender qué anuncios traen ventas y cuáles solo vistas.' },
    ],
    guionResumenSol:
      'Marketing Digital y Publicidad junta creatividad audiovisual y estrategia en redes en una ruta práctica de 3 años. Escucha cómo transcurre un día real.',
    guionDiaSol:
      'Imagina grabar un reel corto para un emprendimiento local por la mañana, editarlo con ritmo y revisar por la tarde cuántas consultas nuevas generó la campaña. Perfecta si te atraen redes, creatividad y resultados concretos.',
    preguntasSugeridasMiniChat: [
      '¿Qué diferencia hay con Ciencias de la Comunicación?',
      '¿Cuál es la pensión referencial mínima y máxima?',
    ],
  },
  C40: {
    riasecCodes: ['S', 'E'],
    visualTheme: createCareerTheme('hospitality-sunlit', {
      canvasBg: '#EEF5F4',
      accent: '#23747C',
      accentSoft: '#C9E5E7',
      promptAtmosphere: 'coastal turquoise, warm sunlit sand cream, terracotta roof accents in paper',
      paperMotifs: ['paper compass and map', 'vintage travel suitcase', 'hotel reception bell'],
    }),
    resumenSimple:
      'Diseñas experiencias memorables para viajeros, gestionas hoteles o guías rutas culturales usando idiomas y hospitalidad.',
    unDiaEnLaVida: [
      'Recibes viajeros en recepción o lideras recorridos culturales con información viva.',
      'Coordinas reservas, itinerarios y proveedores locales para que el viaje fluya.',
      'Resuelves imprevistos con amabilidad en español e inglés.',
    ],
    temasClaveSimple: [
      { titulo: 'Atención hospitalaria e idiomas', explicacion: 'Comunicar con calidez y seguridad a visitantes nacionales y extranjeros.' },
      { titulo: 'Operación de hoteles y agencias', explicacion: 'Organizar reservas, calidad de servicio y logística turística.' },
      { titulo: 'Cultura, geografía y guiado', explicacion: 'Conocer historia y rutas locales para contar experiencias auténticas.' },
    ],
    guionResumenSol:
      'Turismo y Hotelería es una carrera técnica de 3 años para quienes disfrutan atender personas, practicar idiomas y mostrar la riqueza cultural y natural de su región.',
    guionDiaSol:
      'Imagina recibir por la mañana a visitantes en un hotel de tu ciudad, recomendarles una ruta local en inglés y coordinar su paseo sin contratiempos. Es muy cercana al trabajo regional y tiene pensión accesible.',
    preguntasSugeridasMiniChat: [
      '¿Qué tanto inglés se practica durante los 3 años?',
      '¿Se puede trabajar en la propia ciudad sin mudarse?',
    ],
  },
};
