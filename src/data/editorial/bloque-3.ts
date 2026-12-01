import { createCareerTheme } from '@/domain/vocational/themes';
import type { CarreraEditorial } from '@/domain/vocational/types';

export type Bloque3Id =
  | 'C21' | 'C22' | 'C23' | 'C24' | 'C25'
  | 'C26' | 'C27' | 'C28' | 'C29' | 'C30';

export const EDITORIAL_BLOQUE_3: Record<Bloque3Id, CarreraEditorial> = {
  C21: {
    riasecCodes: ['E', 'S', 'I'],
    visualTheme: createCareerTheme('social-parchment', {
      canvasBg: '#F5EFEA',
      accent: '#7D3B46',
      accentSoft: '#E9CFD3',
      promptAtmosphere: 'burgundy plum, warm parchment cream, subtle gold balance accents',
      paperMotifs: ['paper balance scale', 'bound legal books', 'courthouse columns'],
    }),
    resumenSimple:
      'Estudias leyes y argumentos para defender derechos, prevenir conflictos en contratos y asesorar a personas o instituciones.',
    unDiaEnLaVida: [
      'Lees casos complejos, contratos o normas buscando argumentos sólidos.',
      'Redactas escritos claros y negocias acuerdos para evitar juicios largos.',
      'Acompañas a clientes o entidades en trámites legales, audiencias o asesorías.',
    ],
    temasClaveSimple: [
      { titulo: 'Lectura crítica y argumentación', explicacion: 'Aprender a defender una postura con evidencia y lógica.' },
      { titulo: 'Cómo funcionan las leyes y derechos', explicacion: 'Entender normas laborales, civiles, penales y del Estado.' },
      { titulo: 'Negociación y redacción precisa', explicacion: 'Escribir acuerdos claros donde cada palabra importa.' },
    ],
    guionResumenSol:
      'Derecho dura 6 años y se centra en leer, analizar normas y defender causas o acuerdos con argumentos claros. Escucha cómo transcurre un día real en esta carrera.',
    guionDiaSol:
      'Imagina revisar por la mañana un contrato laboral buscando puntos injustos y por la tarde explicar en lenguaje sencillo sus opciones a una familia o emprendedor. Si disfrutas debatir y leer bastante, explora sus datos completos.',
    preguntasSugeridasMiniChat: [
      '¿Cuánto dura Derecho y qué tanto hay que leer?',
      '¿Solo se trabaja en juicios o hay otras salidas?',
    ],
  },
  C22: {
    riasecCodes: ['A', 'S', 'E'],
    visualTheme: createCareerTheme('social-parchment', {
      canvasBg: '#F6EEF0',
      accent: '#B5485D',
      accentSoft: '#F1D0D7',
      promptAtmosphere: 'warm rose coral, crisp studio white, charcoal microphone paper accents',
      paperMotifs: ['studio microphone', 'clapperboard', 'layered story cards'],
    }),
    resumenSimple:
      'Cuentas historias reales y produces mensajes claros en video, audio, periodismo o comunicación dentro de organizaciones.',
    unDiaEnLaVida: [
      'Investigas un tema, entrevistas personas y armas un guion atractivo.',
      'Grabas o editas piezas audiovisuales, podcasts o notas informativas.',
      'Planificas cómo comunica una institución con su comunidad ante distintos escenarios.',
    ],
    temasClaveSimple: [
      { titulo: 'Narrativa y redacción periodística', explicacion: 'Contar hechos reales con claridad, ética y ritmo interesante.' },
      { titulo: 'Producción audiovisual y digital', explicacion: 'Manejar cámara, sonido, guion y edición para comunicar mejor.' },
      { titulo: 'Comunicación corporativa', explicacion: 'Cuidar cómo habla una organización hacia adentro y hacia afuera.' },
    ],
    guionResumenSol:
      'Ciencias de la Comunicación combina creatividad, investigación y medios para contar historias que informen o inspiren a una audiencia. Mira cómo se vive el día a día.',
    guionDiaSol:
      'Imagina salir temprano a entrevistar vecinos para un reportaje breve, editar las mejores tomas en la tarde y pensar el titular exacto que invite a leerlo. Es ideal si disfrutas expresarte y trabajar con medios reales.',
    preguntasSugeridasMiniChat: [
      '¿Qué diferencia hay con Marketing Digital?',
      '¿Se trabaja solo en televisión o también en empresas?',
    ],
  },
  C23: {
    riasecCodes: ['S', 'A'],
    visualTheme: createCareerTheme('social-parchment', {
      canvasBg: '#F7F1E9',
      accent: '#A85D34',
      accentSoft: '#EED6C7',
      promptAtmosphere: 'warm apricot cream, terracotta book covers, sage chalkboard paper',
      paperMotifs: ['open pop-up paper book', 'colorful building blocks', 'classroom chalkboard'],
    }),
    resumenSimple:
      'Diseñas experiencias de aprendizaje para acompañar a niños, adolescentes o adultos a descubrir su potencial.',
    unDiaEnLaVida: [
      'Preparas dinámicas y materiales creativos para que un tema difícil se entienda fácil.',
      'Acompañas a estudiantes detectando quién necesita apoyo extra o un reto mayor.',
      'Evalúas avances y conversas con familias para apoyar el proceso educativo.',
    ],
    temasClaveSimple: [
      { titulo: 'Cómo aprende el cerebro en cada edad', explicacion: 'Adaptar actividades según si trabajas con niños o jóvenes.' },
      { titulo: 'Diseño de materiales y didáctica', explicacion: 'Transformar conceptos abstractos en juegos, proyectos o retos claros.' },
      { titulo: 'Tutoría y clima en el aula', explicacion: 'Construir espacios respetuosos donde dé gusto preguntar.' },
    ],
    guionResumenSol:
      'Educación es mucho más que dictar clases: diseñas maneras creativas de aprender y acompañas el crecimiento de otras personas. Escucha cómo es una jornada.',
    guionDiaSol:
      'Imagina probar una dinámica nueva en clase y ver la cara de alivio de un estudiante que por fin entendió un tema que le costaba. Además de colegios, tiene salidas en tutoría y diseño de materiales educativos.',
    preguntasSugeridasMiniChat: [
      '¿Se puede trabajar diseñando materiales sin estar todo el día en aula?',
      '¿Qué rango de pensión tiene según el registro?',
    ],
  },
  C24: {
    riasecCodes: ['S', 'E'],
    visualTheme: createCareerTheme('social-parchment', {
      canvasBg: '#F4F0EE',
      accent: '#8D4E59',
      accentSoft: '#E7D3D7',
      promptAtmosphere: 'warm rosewood paper, linen cream, soft olive community accents',
      paperMotifs: ['linked paper people circle', 'neighborhood houses', 'support clipboard'],
    }),
    resumenSimple:
      'Gestionas programas de apoyo y conectas a familias o comunidades con redes de salud, educación y derechos.',
    unDiaEnLaVida: [
      'Visitas hogares, hospitales o escuelas para evaluar situaciones familiares complejas.',
      'Coordinas becas, programas sociales o redes de apoyo con municipios e instituciones.',
      'Acompañas procesos de bienestar laboral dentro de empresas u organizaciones.',
    ],
    temasClaveSimple: [
      { titulo: 'Políticas y programas sociales', explicacion: 'Conocer cómo gestionar recursos públicos y comunitarios con impacto real.' },
      { titulo: 'Diagnóstico social y acompañamiento', explicacion: 'Escuchar contextos familiares sin prejuicios para orientar soluciones.' },
      { titulo: 'Bienestar en salud y empresas', explicacion: 'Apoyar a trabajadores y pacientes cuando atraviesan situaciones difíciles.' },
    ],
    guionResumenSol:
      'Trabajo Social conecta directamente con las personas y sus comunidades para organizar soluciones reales frente a problemas cotidianos. Conoce cómo se vive un día en terreno.',
    guionDiaSol:
      'Imagina recorrer un distrito coordinando un programa de salud comunitaria, escuchar a familias y articular soluciones con postas y colegios. Tiene pensiones referenciales accesibles y fuerte impacto humano.',
    preguntasSugeridasMiniChat: [
      '¿En qué se diferencia de Psicología?',
      '¿Dónde trabajan los trabajadores sociales además de municipios?',
    ],
  },
  C25: {
    riasecCodes: ['A', 'R', 'I'],
    visualTheme: createCareerTheme('creative-collage', {
      canvasBg: '#F6F0E8',
      accent: '#B8542A',
      accentSoft: '#F0D5C6',
      promptAtmosphere: 'architectural foam-white paper, warm terracotta clay, crisp graphite scale ruler',
      paperMotifs: ['layered paper scale model', 'drafting compass', 'sunlit window facade'],
    }),
    resumenSimple:
      'Diseñas espacios habitables —casas, plazas, colegios— pensando en luz, comodidad, estética y el entorno de las personas.',
    unDiaEnLaVida: [
      'Dibujas bocetos a mano y modelos 3D probando cómo entra el sol y circula la gente.',
      'Armas maquetas, planos y entregas exigentes en taller junto a compañeros.',
      'Visitas terrenos y obras para revisar acabados y proporción de los espacios.',
    ],
    temasClaveSimple: [
      { titulo: 'Diseño espacial y maquetas', explicacion: 'Pensar en tres dimensiones cómo se siente estar dentro de un lugar.' },
      { titulo: 'Dibujo técnico y cálculo básico', explicacion: 'Unir creatividad artística con medidas reales y normas constructivas.' },
      { titulo: 'Urbanismo y sostenibilidad', explicacion: 'Diseñar barrios y edificios que dialoguen con su clima y ciudad.' },
    ],
    guionResumenSol:
      'Arquitectura combina arte, diseño de espacios y construcción para imaginar lugares donde dé gusto vivir o estudiar. Explora cómo es su día a día.',
    guionDiaSol:
      'Imagina pasar la mañana ajustando una maqueta para que entre mejor luz natural y la tarde recorriendo un terreno observando cómo se integra con el barrio. Recuerda revisar si la institución pide prueba de aptitud.',
    preguntasSugeridasMiniChat: [
      '¿Qué es la prueba de aptitud que figura en requisitos?',
      '¿Cómo se compara con Ingeniería Civil?',
    ],
  },
  C26: {
    riasecCodes: ['A', 'E'],
    visualTheme: createCareerTheme('creative-collage', {
      canvasBg: '#F9F1EB',
      accent: '#D15538',
      accentSoft: '#F5D4CB',
      promptAtmosphere: 'vibrant coral-orange, warm mustard paper, crisp charcoal pen and color swatches',
      paperMotifs: ['color swatch fan', 'stylized stylus pen', 'layered brand poster'],
    }),
    resumenSimple:
      'Comunicas ideas visualmente creando logotipos, empaques, ilustraciones y piezas digitales claras y memorables.',
    unDiaEnLaVida: [
      'Bocetas conceptos a mano y pruebas paletas de color y tipografías.',
      'Diseñas identidad de marca, afiches o interfaces en programas digitales.',
      'Presentas propuestas explicando por qué cada decisión visual ayuda al mensaje.',
    ],
    temasClaveSimple: [
      { titulo: 'Composición, color y tipografía', explicacion: 'Aprender por qué un diseño se lee fácil y transmite emociones.' },
      { titulo: 'Identidad visual y branding', explicacion: 'Construir el rostro gráfico de un proyecto o empresa.' },
      { titulo: 'Diseño digital e ilustración', explicacion: 'Crear piezas para pantallas, redes, libros y empaques reales.' },
    ],
    guionResumenSol:
      'Diseño Gráfico convierte ideas abstractas en imágenes, marcas y piezas digitales que cualquiera entiende de un vistazo. Escucha cómo transcurre un día creativo.',
    guionDiaSol:
      'Imagina empezar con lápiz y papel explorando ideas para un festival juvenil, pasarlas a pantalla eligiendo colores y presentar tres caminos claros al cliente. Combina arte visual con comunicación práctica.',
    preguntasSugeridasMiniChat: [
      '¿Sirve aunque no dibuje perfecto al inicio?',
      '¿Qué salidas laborales tiene además de agencias?',
    ],
  },
  C27: {
    riasecCodes: ['R', 'I'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#EBF3F7',
      accent: '#1E6488',
      accentSoft: '#CCE2EE',
      promptAtmosphere: 'bright sky blueprint, crisp cream code blocks, mint highlight switches',
      paperMotifs: ['fast-build code blocks', 'laptop with app mockup', 'checkered sprint card'],
    }),
    resumenSimple:
      'Programa técnico de 3 años enfocado directo en programar, probar y mantener aplicaciones para insertarte pronto en tecnología.',
    unDiaEnLaVida: [
      'Escribes código práctico desde los primeros ciclos para resolver tareas reales.',
      'Pruebas aplicaciones detectando errores antes de publicar cambios.',
      'Das soporte técnico a aplicaciones existentes mejorando velocidad y estabilidad.',
    ],
    temasClaveSimple: [
      { titulo: 'Lógica de programación aplicada', explicacion: 'Ir directo a construir programas funcionales paso a paso.' },
      { titulo: 'Pruebas y control de calidad', explicacion: 'Verificar que cada botón y formulario responda sin fallos.' },
      { titulo: 'Inglés técnico para documentación', explicacion: 'Leer guías reales de programación para seguir aprendiendo.' },
    ],
    guionResumenSol:
      'Desarrollo de Software dura 3 años y va directo a la práctica de programar y probar aplicaciones, con pensiones más bajas que una universidad privada. Conoce cómo es un día normal.',
    guionDiaSol:
      'Imagina sentarte frente a tu código, resolver un error en el carrito de una app y ver tu mejora publicada esa misma tarde. Es una ruta ágil de 3 años para empezar a trabajar pronto en tecnología.',
    preguntasSugeridasMiniChat: [
      '¿Puedo trabajar al terminar los 3 años?',
      '¿Cómo se compara en costo con Ingeniería de Software?',
    ],
  },
  C28: {
    riasecCodes: ['R', 'I', 'C'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#EDF3F8',
      accent: '#2D5E8E',
      accentSoft: '#CFE0F2',
      promptAtmosphere: 'cloud white layered paper, cerulean sky blue, neat fiber cable strands',
      paperMotifs: ['layered paper cloud', 'network router box', 'connected server rack'],
    }),
    resumenSimple:
      'Programa de 3 años donde armas redes, configuras servidores en la nube y mantienes conectadas a las empresas.',
    unDiaEnLaVida: [
      'Configuras equipos de red, Wi-Fi corporativo y accesos seguros.',
      'Administras servidores en la nube para que páginas y sistemas no se caigan.',
      'Diagnosticas fallos de conexión y optimizas el tráfico de datos.',
    ],
    temasClaveSimple: [
      { titulo: 'Cableado, routers y redes reales', explicacion: 'Armar y configurar la infraestructura física que conecta computadoras.' },
      { titulo: 'Administración en la nube', explicacion: 'Manejar servidores remotos y respaldos automáticos.' },
      { titulo: 'Seguridad básica de red', explicacion: 'Controlar quién entra y proteger conexiones de trabajo.' },
    ],
    guionResumenSol:
      'En Redes y Computación en la Nube aprendes en 3 años a mantener funcionando el internet, los servidores y la nube que sostienen a toda empresa moderna. Escucha un día típico.',
    guionDiaSol:
      'Imagina configurar por la mañana una red nueva para un colegio y por la tarde monitorear servidores en la nube para que miles de usuarios entren sin cortes. Combina manos en equipos con gestión digital.',
    preguntasSugeridasMiniChat: [
      '¿Aquí se trabaja más con hardware o con código?',
      '¿Qué salidas laborales hay en 3 años?',
    ],
  },
  C29: {
    riasecCodes: ['R', 'S', 'C'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#EEF4F5',
      accent: '#2C6B74',
      accentSoft: '#CEE3E6',
      promptAtmosphere: 'clean slate teal, soft cream tool tray, friendly warm amber accents',
      paperMotifs: ['open laptop with precision screwdriver', 'helpdesk headset', 'diagnostic checklist'],
    }),
    resumenSimple:
      'Reparas equipos, resuelves problemas tecnológicos diarios y ayudas a personas y oficinas a trabajar sin interrupciones.',
    unDiaEnLaVida: [
      'Diagnosticas computadoras lentas, fallos de hardware o impresoras en red.',
      'Atiendes consultas de usuarios con paciencia explicando soluciones simples.',
      'Realizas mantenimiento preventivo y respaldos de información.',
    ],
    temasClaveSimple: [
      { titulo: 'Armado y reparación de equipos', explicacion: 'Identificar piezas dañadas y mantener computadoras al día.' },
      { titulo: 'Mesa de ayuda y atención clara', explicacion: 'Guiar a personas con poca experiencia tecnológica sin enredarlas.' },
      { titulo: 'Sistemas operativos y redes básicas', explicacion: 'Instalar software, permisos y conexiones de oficina.' },
    ],
    guionResumenSol:
      'Soporte de Tecnologías de la Información es una carrera técnica de 3 años y costo accesible enfocada en reparar equipos y ayudar directamente a las personas con su tecnología.',
    guionDiaSol:
      'Imagina empezar resolviendo la falla de una laptop clave para una presentación y terminar dejando configurada una sala entera de trabajo. Si te gusta desarmar equipos y explicar con paciencia, mírala de cerca.',
    preguntasSugeridasMiniChat: [
      '¿Es la opción tecnológica más accesible en pensión?',
      '¿Qué requisitos pide para ingresar?',
    ],
  },
  C30: {
    riasecCodes: ['A', 'I', 'R'],
    visualTheme: createCareerTheme('tech-blueprint', {
      canvasBg: '#F0F2F8',
      accent: '#4C5299',
      accentSoft: '#D8DAF2',
      promptAtmosphere: 'indigo-violet paper layers, crisp white browser cards, coral button accents',
      paperMotifs: ['layered browser window', 'UI wireframe cards', 'paintbrush and code brackets'],
    }),
    resumenSimple:
      'Programa técnico de 3 años que une diseño visual y programación para crear páginas web atractivas y fáciles de usar.',
    unDiaEnLaVida: [
      'Maquetas prototipos visuales cuidando colores, tipografía y versión móvil.',
      'Escribes código web para volver interactiva cada sección de la página.',
      'Pruebas que cualquier persona navegue sin perderse desde su celular.',
    ],
    temasClaveSimple: [
      { titulo: 'Diseño de interfaces amigables', explicacion: 'Organizar botones y pantallas para que se entiendan sin manual.' },
      { titulo: 'Maquetación y desarrollo web', explicacion: 'Llevar un diseño visual real a código funcionando en navegador.' },
      { titulo: 'Inglés y herramientas actuales', explicacion: 'Seguir recursos web modernos y trabajar con buenas prácticas.' },
    ],
    guionResumenSol:
      'Diseño y Desarrollo Web es un puente de 3 años entre el arte visual y la programación práctica para dar vida a sitios e interfaces digitales. Conoce cómo se vive un día ahí.',
    guionDiaSol:
      'Imagina diseñar primero la pantalla de una tienda local cuidando sus colores, y luego pasar esa idea a código para probarla en tu propio celular. Ideal si te gusta tanto lo visual como construir cosas funcionales.',
    preguntasSugeridasMiniChat: [
      '¿Necesito saber dibujar para estudiar Diseño Web?',
      '¿Cuál es la diferencia con Diseño Gráfico?',
    ],
  },
};
