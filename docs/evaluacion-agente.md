# Evaluación del agente Worky

Generado: 2026-12-01T07:45:54.428Z · Modelo: `qwen3.5:4b` · Proveedor: `ollama`

Conversación simulada: el "estudiante" elige la opción rápida más cercana a sus intereses y, en la restricción práctica, responde con su preferencia y presupuesto del CSV de perfiles.

## Resumen

- Pregunta (discovery): mediana 1652 ms · p90 3135 ms · máx 4464 ms (n=36)
- Recomendación final: mediana 5457 ms · p90 5704 ms · máx 10301 ms (n=11)
- Mini-chat (career_qa): mediana 2511 ms · p90 6265 ms · máx 6265 ms (n=10)

| Caso | Preguntas | Turnos del modelo | Respaldo | Latencia media pregunta | Latencia recomendación | Recomendaciones |
|---|---|---|---|---|---|---|
| P01 | 4 | 5/5 | 0 | 2256 ms | 5528 ms | Desarrollo de Software, Redes y Computación en la Nube, Ingeniería de Sistemas |
| P02 | 5 | 6/6 | 0 | 1772 ms | 5361 ms | Enfermería, Nutrición y Dietética, Enfermería Técnica |
| P03 | 3 | 4/4 | 0 | 1951 ms | 5475 ms | Diseño Gráfico, Marketing Digital y Publicidad, Diseño y Desarrollo Web |
| P04 | 3 | 4/4 | 0 | 2588 ms | 5602 ms | Turismo y Hotelería, Negocios Internacionales, Trabajo Social |
| P05 | 3 | 4/4 | 0 | 1577 ms | 5380 ms | Administración de Empresas (técnica), Administración, Marketing |
| P06 | 3 | 4/4 | 0 | 2109 ms | 5704 ms | Mecatrónica Automotriz, Electrónica y Automatización Industrial, Soporte de Tecnologías de la Información |
| P07 | 3 | 4/4 | 0 | 1614 ms | 4944 ms | Ingeniería Ambiental, Medicina Humana, Ingeniería de Minas |
| P08 | 3 | 4/4 | 0 | 1580 ms | 5206 ms | Derecho, Economía, Trabajo Social |
| P09 | 3 | 4/4 | 0 | 1521 ms | 5457 ms | Contabilidad, Contabilidad (técnica), Economía |
| P10 | 3 | 4/4 | 0 | 2233 ms | 4719 ms | Marketing, Diseño Gráfico, Marketing Digital y Publicidad |
| P01 sin perfil | 4 | 4/5 | 1 | 6168 ms | 10301 ms | Redes y Computación en la Nube, Desarrollo de Software, Ingeniería de Sistemas |

## P01

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 3150 | pregunta | model | hacer_pregunta → hacer_pregunta | P1: Imagina que un sábado tienes tiempo libre y quieres aprender algo nuevo por tu cuenta...? → «programas juegos» |
| 1591 | pregunta | model | hacer_pregunta | P2: Si te da la idea de crear tus propios videojuegos, ¿qué parte te llama más la atención? → «programar el juego» |
| 2714 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: un sábado libre... ¿qué harías? → «aprender lógica de programación» |
| 1570 | pregunta | model | hacer_pregunta | P4: Si te proponen un reto lógico en clase, ¿qué haces? → «Ninguna mucho. A mí me gusta tecnología, programar, videojuegos.» |
| 5528 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | desarrollo-de-software (Afinidad muy alta): Te gusta programar y crear aplicaciones, y es un programa técnico de 3 años con opción pública o beca.<br>redes-y-computacion-en-la-nube (Buen equilibrio práctico): Tu interés en tecnología te lleva a este campo, y es un programa técnico corto con opciones de estudio gratuitas.<br>ingenieria-de-sistemas (Alternativa a explorar): Es una carrera universitaria que combina tecnología y programación, ideal si quieres profundizar más en el área. |

## P02

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1550 | pregunta | model | hacer_pregunta | P1: ¿Qué harías un sábado libre para pasar el tiempo? → «ayudar a alguien» |
| 1476 | pregunta | model | hacer_pregunta | P2: un día de lluvia en Arequipa, ¿qué harías? → «ayudar a alguien» |
| 2743 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿cómo te imaginas trabajando en un equipo? → «ayudar a los demás» |
| 1571 | pregunta | model | hacer_pregunta | P4: un proyecto de clase, ¿qué rol te gustaría tener? → «el que ayuda» |
| 1522 | pregunta | model | hacer_pregunta | P5: si tuvieras un presupuesto limitado, ¿qué priorizarías? → «universidad. Mi familia puede pagar hasta S/ 1500 al mes.» |
| 5361 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | enfermeria (Afinidad muy alta): Te gusta ayudar a personas y tienes interés en salud.<br>nutricion-y-dietetica (Buen equilibrio práctico): Tu interés en deporte y salud se alinea con esta carrera.<br>enfermeria-tecnica (Alternativa a explorar): Es un programa técnico de 3 años que también te permite ayudar a personas en el área de la salud. |

## P03

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1715 | pregunta | model | hacer_pregunta | P1: Si un sábado libre quieres diseñar algo para redes sociales... ¿qué harías? → «Dibujaría una ilustración» |
| 2573 | pregunta | model | hacer_pregunta → hacer_pregunta | P2: un proyecto de diseño gráfico para la escuela... ¿cómo lo harías? → «Ninguna mucho. A mí me gusta dibujar, diseño, redes sociales.» |
| 1565 | pregunta | model | hacer_pregunta | P3: Si tuvieras que explicar tu dibujo a alguien sin usar palabras... ¿qué harías? → «dibujaría una historia» |
| 5475 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | diseno-grafico (Afinidad muy alta): Te gusta dibujar y diseñar, y esta carrera usa esas mismas habilidades para crear cosas visuales.<br>marketing-digital-y-publicidad (Buen equilibrio práctico): Usa creatividad para hacer contenido en redes sociales, algo que ya disfrutas hacer.<br>diseno-y-desarrollo-web (Alternativa a explorar): Combina diseño con tecnología, ideal si quieres crear cosas visuales que funcionen en internet. |

## P04

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1689 | pregunta | model | hacer_pregunta | P1: ¿Qué harías si un sábado libre pudieras visitar una ciudad nueva sin preocuparte por el dinero? → «Ninguna mucho. A mí me gusta idiomas, viajar, atender personas.» |
| 1612 | pregunta | model | hacer_pregunta | P2: ¿En qué situación te sientes más cómodo usando inglés o comunicándote con gente de otros lugares? → «Ninguna mucho. A mí me gusta idiomas, viajar, atender personas.» |
| 4464 | pregunta | model | hacer_pregunta → hacer_pregunta → hacer_pregunta | P3: ¿Qué harías si pudieras tomar un curso nuevo para mejorar tu inglés? → «Clase de idiomas» |
| 5602 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | turismo-y-hoteleria (Afinidad muy alta): Te apasionan idiomas, viajar y atender personas, y es un programa técnico de 3 años con opción pública o beca.<br>negocios-internacionales (Buen equilibrio práctico): Tu gusto por idiomas y viajar encaja bien con esta carrera universitaria que te conecta con el mundo.<br>trabajo-social (Alternativa a explorar): Te gusta atender personas, y aunque no coincide directamente con tus intereses principales, es una opción pública de 5 años. |

## P05

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1712 | pregunta | model | hacer_pregunta | P1: ¿Qué harías si un sábado libre te pidieran organizar una venta de comida para tu escuela? → «Organizaría la venta» |
| 1503 | pregunta | model | hacer_pregunta | P2: Si organizas esa venta, ¿qué rol te imaginas que juegas? → «Liderando el grupo» |
| 1515 | pregunta | model | hacer_pregunta | P3: En un trabajo grupal sobre emprendimiento, ¿cómo te sientes al tener la idea inicial? → «Ninguna mucho. A mí me gusta negocios, emprender, liderar.» |
| 5380 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | administracion-de-empresas-tecnica (Buen equilibrio práctico): Te apasiona organizar y emprender, y es un programa técnico de 3 años que puedes hacer mientras trabajas.<br>administracion (Afinidad muy alta): Tu interés en liderar y gestionar negocios se alinea con esta carrera universitaria de 5 años.<br>marketing (Alternativa a explorar): Te gusta emprender, y el marketing te ayuda a vender ideas y productos. |

## P06

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1733 | pregunta | model | hacer_pregunta | P1: un sábado libre… ¿qué harías si tuvieras que arreglar algo en casa? → «reparar un electrodoméstico» |
| 1657 | pregunta | model | hacer_pregunta | P2: cuando reparas algo, ¿qué te parece más importante: entender cómo funciona o conseguir la pieza correcta? → «Ninguna mucho. A mí me gusta máquinas, reparar equipos, autos.» |
| 2937 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: en un trabajo grupal… ¿qué prefieres hacer? → «Ninguna mucho. A mí me gusta máquinas, reparar equipos, autos.» |
| 5704 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | mecatronica-automotriz (Afinidad muy alta): Te gustan los autos y reparar equipos, y este programa técnico de 3 años te da esas habilidades prácticas.<br>electronica-y-automatizacion-industrial (Buen equilibrio práctico): Te gustan las máquinas, y este programa técnico de 3 años te enseña a trabajar con sistemas industriales.<br>soporte-de-tecnologias-de-la-informacion (Alternativa a explorar): Te gusta reparar equipos, y este programa técnico de 3 años te ayuda a entender cómo funcionan las tecnologías. |

## P07

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1652 | pregunta | model | hacer_pregunta | P1: Si un sábado libre exploras el bosque cercano a tu casa, ¿qué harías? → «Observar animales» |
| 1607 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal sobre la naturaleza, ¿cómo te sientes al investigar datos de una especie en particular? → «Ninguna mucho. A mí me gusta medio ambiente, naturaleza, investigar.» |
| 1583 | pregunta | model | hacer_pregunta | P3: Si tienes que investigar un problema ambiental, ¿qué te llama más la atención? → «Ninguna mucho. A mí me gusta medio ambiente, naturaleza, investigar.» |
| 4944 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | ingenieria-ambiental (Afinidad muy alta): Te gusta medio ambiente, naturaleza e investigar, y es una carrera universitaria de 5 años.<br>medicina-humana (Buen equilibrio práctico): Te gusta investigar y es una carrera universitaria de 7 años.<br>ingenieria-de-minas (Alternativa a explorar): Te gusta naturaleza y es una carrera universitaria de 5 años. |

## P08

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1672 | pregunta | model | hacer_pregunta | P1: Si un sábado libre vas a leer un libro sobre historia o actualidad… ¿qué te llama más la atención? → «los debates políticos» |
| 1572 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal, tu rol es defender una postura. ¿Qué haces primero? → «Ninguna mucho. A mí me gusta debatir, leer, sociedad.» |
| 1497 | pregunta | model | hacer_pregunta | P3: Si tienes que defender una postura en un debate, ¿qué te ayuda más a convencer? → «Ninguna mucho. A mí me gusta debatir, leer, sociedad.» |
| 5206 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | derecho (Afinidad muy alta): Te apasiona debatir y leer sobre temas de sociedad, lo que encaja con defender posturas.<br>economia (Buen equilibrio práctico): Te interesa la sociedad y entender cómo funciona el mundo, algo clave en economía.<br>trabajo-social (Alternativa a explorar): Permite trabajar con personas y temas sociales, sin presiones académicas excesivas. |

## P09

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1741 | pregunta | model | hacer_pregunta | P1: Imagina que tienes un sábado libre para explorar una ciudad nueva... ¿qué harías? → «Ninguna mucho. A mí me gusta números, orden, analizar.» |
| 1439 | pregunta | model | hacer_pregunta | P2: Si tuvieras que organizar un evento con personas, ¿qué te gustaría hacer? → «Ninguna mucho. A mí me gusta números, orden, analizar.» |
| 1384 | pregunta | model | hacer_pregunta | P3: un trabajo grupal donde hay que resolver problemas... ¿qué harías? → «calcular» |
| 5457 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | contabilidad (Afinidad muy alta): Te gustan los números y el orden, y esta carrera te permite trabajar con datos de forma organizada.<br>contabilidad-tecnica (Buen equilibrio práctico): Es más corta (3 años) y también se alinea con tus gustos por los números y el orden.<br>economia (Alternativa a explorar): Te gusta analizar, y esta carrera te ayuda a entender cómo funcionan las cosas en la economía. |

## P10

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1496 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un sábado libre? → «escuchar música» |
| 2548 | pregunta | model | hacer_pregunta → hacer_pregunta | P2: ¿Qué harías en un trabajo grupal con amigos? → «hacer un video corto» |
| 2655 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿Qué harías en un proyecto de arte o cultura? → «Ninguna mucho. A mí me gusta música, videos, varias cosas.» |
| 4719 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | marketing (Buen equilibrio práctico): Te gusta crear contenido, algo clave en marketing.<br>diseno-grafico (Alternativa a explorar): Tu creatividad se usa mucho para diseñar imágenes y videos.<br>marketing-digital-y-publicidad (Buen equilibrio práctico): Te apasiona hacer videos, algo esencial en este programa técnico. |

## P01 sin perfil

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1491 | pregunta | model | hacer_pregunta | P1: ¿Qué te gusta hacer en tu tiempo libre? → «jugar videojuegos» |
| 4055 | pregunta | model | hacer_pregunta → hacer_pregunta → hacer_pregunta | P2: ¿En qué tipo de trabajos te imaginas que puedas colaborar? → «en un equipo de videojuegos» |
| 3135 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿prefieres estudiar algo corto (3 años) o una carrera larga (5 años o más)? ¿Tu familia puede pagar la pensión o necesitas opción pública/beca? → «carrera corta para trabajar pronto. Mi familia puede pagar hasta S/ 800 al mes.» |
| 15991 | pregunta | fallback |  | P4: ¿Dónde te imaginas trabajando? → «Ninguna mucho. A mí me gusta tecnología, programar, videojuegos.» |
| 10301 | recomendaciones | model | puntuar_carreras → puntuar_carreras → emitir_recomendaciones → emitir_recomendaciones | redes-y-computacion-en-la-nube (Buen equilibrio práctico): Te gusta tecnología y este programa técnico de 3 años coincide con eso. Además, hay opción pública o beca.<br>desarrollo-de-software (Afinidad muy alta): Tu interés en programar es clave aquí. Es un programa técnico de 3 años que se alinea con lo que te apasiona.<br>ingenieria-de-sistemas (Alternativa a explorar): Si tu familia puede pagar más, esta carrera universitaria de 5 años también encaja por tu interés en tecnología. |

## Mini-chat (career_qa)

| ms | fuente | herramientas | pregunta | respuesta |
|---|---|---|---|---|
| 2511 | model | consultar_ficha_carrera → responder_estudiante | C01: ¿Cuál es la diferencia con Ingeniería de Software? | La diferencia es que Ingeniería de Sistemas diseña todo el sistema tecnológico de una empresa, mientras que Ingeniería de Software se enfoca en construir aplicaciones web y móviles. Ambas son carreras de 5 años y requieren secundaria completa. |
| 1628 | model | responder_estudiante | C01: ¿Necesito ser un genio en matemática para empezar? | No necesitas ser un genio, solo tener secundaria completa y pasar el examen de admisión. La ficha dice que los cursos del colegio relacionados son matemática e inglés, pero no exige un nivel sobrenatural. |
| 1377 | model | responder_estudiante | C11: ¿Por qué dura 7 años y qué implica el examen de admisión? | La carrera dura 7 años porque requiere una formación profunda en anatomía, fisiología y enfermedades. El examen de admisión es muy competitivo para seleccionar a quienes tienen las bases necesarias. Implica estudiar ciencias naturales y tener buena preparación académica antes de ingresar. |
| 3245 | model | consultar_ficha_carrera → consultar_ficha_carrera → consultar_ficha_carrera → responder_estudiante | C11: ¿Qué otras carreras de salud duran menos tiempo? | Hay otras carreras de salud que duran 5 años, menos que Medicina Humana. Enfermería, Odontología y Nutrición y Dietética también son opciones universitarias. La ficha no indica diferencias en la duración entre ellas. |
| 1260 | model | responder_estudiante | C27: ¿Puedo trabajar al terminar los 3 años? | Sí, al terminar los 3 años tienes salidas laborales como programador, soporte de aplicaciones o pruebas de software. La ficha indica que el programa técnico está enfocado para insertarte pronto en tecnología. |
| 6265 | model | consultar_ficha_carrera → responder_estudiante → responder_estudiante | C27: ¿Cómo se compara en costo con Ingeniería de Software? | El Desarrollo de Software es un programa técnico de 3 años, mientras que la Ingeniería de Software es una carrera universitaria de 5 años. La pensión, que es lo que se paga por estudiar, va desde S/ 0 hasta S/ 900/mes para el técnico y entre S/ 900 y S/ 2.500/mes para la ingeniería. |
| 2248 | model | consultar_ficha_carrera → responder_estudiante | C32: ¿Pesa mucho tener notas bajas en letras para esta carrera? | La ficha dice que necesitas secundaria completa, pero no menciona si las notas bajas te impiden entrar. Te sugiero preguntar en el colegio sobre los detalles de la evaluación de ingreso para saberlo con certeza. |
| 2091 | model | consultar_ficha_carrera → responder_estudiante | C32: ¿Dónde trabajan además de talleres pequeños? | Además de talleres pequeños, los egresados trabajan en concesionarios, haciendo diagnósticos automotrices. También pueden laborar en empresas de mantenimiento o en flotas de transporte. |
| 2547 | model | consultar_ficha_carrera → responder_estudiante | C37: ¿Puedo trabajar como asistente contable antes de terminar? | Sí, puedes trabajar como asistente contable antes de terminar. La ficha dice que una salida laboral es "Asistencia contable", pero la carrera dura 3 años completos. |
| 4567 | model | consultar_ficha_carrera → responder_estudiante → responder_estudiante | C37: ¿Qué pasa si quiero luego sacar título universitario? | Sí, puedes continuar con la carrera universitaria de Contabilidad. La duración es de 5 años y la pensión, que es lo que se paga por estudiar, va desde S/ 0 hasta S/ 1,800/mes. Los cursos relacionados son Matemática. |
