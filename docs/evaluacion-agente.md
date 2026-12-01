# Evaluación del agente Worky

Generado: 2026-12-01T06:41:24.585Z · Modelo: `qwen3.5:4b` · Proveedor: `ollama`

Conversación simulada: el "estudiante" elige la opción rápida más cercana a sus intereses y, en la restricción práctica, responde con su preferencia y presupuesto del CSV de perfiles.

## Resumen

- Pregunta (discovery): mediana 1484 ms · p90 2866 ms · máx 6055 ms (n=35)
- Recomendación final: mediana 5268 ms · p90 5708 ms · máx 9668 ms (n=11)
- Mini-chat (career_qa): mediana 1978 ms · p90 3376 ms · máx 3376 ms (n=10)

| Caso | Preguntas | Turnos del modelo | Respaldo | Latencia media pregunta | Latencia recomendación | Recomendaciones |
|---|---|---|---|---|---|---|
| P01 | 4 | 5/5 | 0 | 3087 ms | 5192 ms | Desarrollo de Software, Redes y Computación en la Nube, Ingeniería de Sistemas |
| P02 | 3 | 4/4 | 0 | 1724 ms | 5347 ms | Enfermería, Nutrición y Dietética, Enfermería Técnica |
| P03 | 4 | 5/5 | 0 | 1802 ms | 5268 ms | Diseño Gráfico, Marketing Digital y Publicidad, Arquitectura |
| P04 | 3 | 4/4 | 0 | 1792 ms | 5315 ms | Turismo y Hotelería, Negocios Internacionales, Trabajo Social |
| P05 | 3 | 4/4 | 0 | 1575 ms | 5610 ms | Administración de Empresas (técnica), Administración, Gastronomía |
| P06 | 3 | 4/4 | 0 | 2005 ms | 5708 ms | Mecatrónica Automotriz, Soporte de Tecnologías de la Información, Electrónica y Automatización Industrial |
| P07 | 3 | 4/4 | 0 | 1447 ms | 5089 ms | Ingeniería Ambiental, Ciencia de Datos, Ingeniería de Minas |
| P08 | 3 | 4/4 | 0 | 1785 ms | 4996 ms | Derecho, Economía, Trabajo Social |
| P09 | 3 | 4/4 | 0 | 1451 ms | 4965 ms | Contabilidad, Contabilidad (técnica), Ciencia de Datos |
| P10 | 3 | 4/4 | 0 | 1417 ms | 5070 ms | Marketing Digital y Publicidad, Diseño Gráfico, Ciencias de la Comunicación |
| P01 sin perfil | 3 | 4/4 | 0 | 1760 ms | 9668 ms | Redes y Computación en la Nube, Desarrollo de Software, Ingeniería de Sistemas |

## P01

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1847 | pregunta | model | hacer_pregunta | P1: Un sábado libre, ¿qué harías si tuvieras que programar un videojuego? → «Programar los niveles» |
| 1485 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal de programación, ¿cómo te sientes cuando alguien no entiende la lógica del código? → «Ninguna mucho. A mí me gusta tecnología, programar, videojuegos.» |
| 2960 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: Si tuvieras que resolver un problema técnico, ¿qué harías primero? → «Ninguna mucho. A mí me gusta tecnología, programar, videojuegos.» |
| 6055 | pregunta | model | hacer_pregunta → hacer_pregunta → hacer_pregunta → hacer_pregunta | P4: ¿cuáles son tus cursos favoritos? → «Ciencia y Tecnología» |
| 5192 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | desarrollo-de-software (Buen equilibrio práctico): Te gusta programar, y este programa técnico de 3 años te permite trabajar pronto sin gastar mucho.<br>redes-y-computacion-en-la-nube (Alternativa a explorar): Tu interés en tecnología se alinea con este programa técnico corto y económico.<br>ingenieria-de-sistemas (Buen equilibrio práctico): Si prefieres la universidad, esta carrera de 5 años cubre tu gusto por la tecnología con opciones públicas. |

## P02

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1484 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un sábado libre? → «Ayudar a alguien» |
| 2337 | pregunta | model | hacer_pregunta → hacer_pregunta | P2: ¿Qué harías en un trabajo grupal con amigos? → «ayudar» |
| 1352 | pregunta | model | hacer_pregunta | P3: un proyecto de arte o cultura... ¿qué te gustaría hacer? → «Ninguna mucho. A mí me gusta salud, ayudar a personas, deporte.» |
| 5347 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | enfermeria (Afinidad muy alta): Te gusta salud y ayudar a personas, y hay opción pública o beca.<br>nutricion-y-dietetica (Buen equilibrio práctico): Coincide con tus gustos por salud y deporte, y también puedes estudiar en opción pública.<br>enfermeria-tecnica (Alternativa a explorar): Es más corta (3 años) y te permite ayudar a personas desde la salud, con pensión que entra en tu presupuesto. |

## P03

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1480 | pregunta | model | hacer_pregunta | P1: Si un sábado libre quieres dibujar algo para redes sociales, ¿qué te gustaría crear? → «un diseño de logo» |
| 1346 | pregunta | model | hacer_pregunta | P2: ¿Qué herramientas usas para hacer ese logo? → «Ninguna mucho. A mí me gusta dibujar, diseño, redes sociales.» |
| 1515 | pregunta | model | hacer_pregunta | P3: Si un trabajo grupal necesita una imagen impactante, ¿qué harías para que se vea bien? → «Ninguna mucho. A mí me gusta dibujar, diseño, redes sociales.» |
| 2866 | pregunta | model | hacer_pregunta → hacer_pregunta | P4: ¿Qué tipo de cursos te gustaría tomar para mejorar tus diseños? → «Diseño gráfico» |
| 5268 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | diseno-grafico (Afinidad muy alta): Te gusta dibujar y diseño, y la carrera te da salida laboral en agencias o estudios gráficos.<br>marketing-digital-y-publicidad (Buen equilibrio práctico): Tu interés en redes sociales se conecta con este programa técnico de 3 años que forma profesionales digitales.<br>arquitectura (Alternativa a explorar): Te gusta dibujar y diseño, y la arquitectura combina ambos con proyectos creativos y salida laboral clara. |

## P04

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1453 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un sábado libre? → «Ninguna mucho. A mí me gusta idiomas, viajar, atender personas.» |
| 1310 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal, ¿qué rol te gustaría asumir? → «Ninguna mucho. A mí me gusta idiomas, viajar, atender personas.» |
| 2613 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿Qué tipo de curso te gustaría tomar para mejorar tus habilidades? → «Inglés avanzado» |
| 5315 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | turismo-y-hoteleria (Afinidad muy alta): Te apasionan idiomas, viajar y atender personas, y este programa técnico tiene opción pública o beca.<br>negocios-internacionales (Buen equilibrio práctico): Coincide con tus gustos de idiomas y viajar, aunque requiere más presupuesto mensual.<br>trabajo-social (Alternativa a explorar): Es una carrera universitaria con opción pública o beca, ideal si prefieres atender personas sin costo alto. |

## P05

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1822 | pregunta | model | hacer_pregunta | P1: Si un sábado libre quieres organizar una venta de comida en tu colegio, ¿qué harías? → «Organizar todo con anticipación» |
| 1449 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal sobre emprendimiento, ¿cómo te sientes al tener que liderar la idea? → «Ninguna mucho. A mí me gusta negocios, emprender, liderar.» |
| 1453 | pregunta | model | hacer_pregunta | P3: Si tienes un proyecto de negocio en mente, ¿qué es lo primero que haces? → «Ninguna mucho. A mí me gusta negocios, emprender, liderar.» |
| 5610 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | administracion-de-empresas-tecnica (Alternativa a explorar): Te gusta emprender y organizar, y este programa técnico de 3 años te da herramientas prácticas para negocios.<br>administracion (Buen equilibrio práctico): Tu interés en liderar y gestionar empresas se alinea con esta carrera universitaria que forma profesionales completos.<br>gastronomia (Alternativa a explorar): Te gusta emprender, y este programa técnico de 3 años te permite iniciar tu propio negocio gastronómico. |

## P06

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1414 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer si tienes un sábado libre? → «reparar algo» |
| 1506 | pregunta | model | hacer_pregunta | P2: ...si reparas un equipo electrónico roto en casa, ¿qué paso priorizas? → «mirar el manual» |
| 3095 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿Qué harías si tuvieras que arreglar un equipo junto con tus amigos? → «leer el manual» |
| 5708 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | mecatronica-automotriz (Afinidad muy alta): Te gustan los autos y reparar equipos, y este programa técnico de 3 años cubre esos intereses.<br>soporte-de-tecnologias-de-la-informacion (Buen equilibrio práctico): Tu interés en reparar equipos se alinea con esta carrera técnica que puedes estudiar en opción pública.<br>electronica-y-automatizacion-industrial (Alternativa a explorar): Te gustan las máquinas y este programa técnico de 3 años te da una base sólida en ese campo. |

## P07

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1617 | pregunta | model | hacer_pregunta | P1: Imagina que un sábado libre vas a explorar una selva cerca de tu casa. ¿Qué harías? → «Observar animales» |
| 1304 | pregunta | model | hacer_pregunta | P2: Si ves un animal raro, ¿qué haces? → «Ninguna mucho. A mí me gusta medio ambiente, naturaleza, investigar.» |
| 1421 | pregunta | model | hacer_pregunta | P3: En un trabajo grupal sobre la selva, ¿cuál es tu rol favorito? → «Investigar datos» |
| 5089 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | ingenieria-ambiental (Afinidad muy alta): Te apasiona el medio ambiente y la investigación, y esta carrera te permite trabajar en proyectos ecológicos reales.<br>ciencia-de-datos (Buen equilibrio práctico): Tu gusto por investigar datos se combina con analizar información para entender fenómenos naturales o ambientales.<br>ingenieria-de-minas (Alternativa a explorar): Te atrae la naturaleza y el trabajo de campo, y esta carrera te conecta con recursos naturales y su gestión. |

## P08

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1497 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un sábado libre? → «Leer un libro» |
| 2446 | pregunta | model | hacer_pregunta → hacer_pregunta | P2: ¿Qué harías en un trabajo grupal? → «redactar el informe» |
| 1411 | pregunta | model | hacer_pregunta | P3: Si ves una noticia sobre un problema social, ¿qué harías primero? → «Ninguna mucho. A mí me gusta debatir, leer, sociedad.» |
| 4996 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | derecho (Afinidad muy alta): Te gusta debatir y leer; Derecho te permite analizar problemas sociales con argumentos sólidos.<br>economia (Buen equilibrio práctico): Tu interés en sociedad se conecta con entender cómo funcionan las instituciones y la economía.<br>trabajo-social (Alternativa a explorar): Permite trabajar directamente con personas y comunidades, alineado con tu gusto por temas sociales. |

## P09

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1503 | pregunta | model | hacer_pregunta | P1: Si un sábado libre resolvías problemas matemáticos o organizabas datos… ¿qué te llamaba más la atención? → «los números» |
| 1456 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal, si tenías que calcular promedios o ordenar información… ¿qué hacías primero? → «calcular» |
| 1393 | pregunta | model | hacer_pregunta | P3: Si analizabas datos de una encuesta o medías resultados… ¿qué te gustaba más hacer? → «ordenar» |
| 4965 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | contabilidad (Afinidad muy alta): Te gusta los números y el orden, y esta carrera te da opciones de empleo con buena estabilidad.<br>contabilidad-tecnica (Buen equilibrio práctico): Es más corta (3 años) y también se alinea con tus gustos por organizar datos y hacer cálculos.<br>ciencia-de-datos (Alternativa a explorar): Te gusta analizar, y esta carrera te ayuda a entender cómo se usan los datos en el mundo actual. |

## P10

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1567 | pregunta | model | hacer_pregunta | P1: Un sábado libre, ¿qué harías si tuvieras que crear algo nuevo? → «hacer un video» |
| 1271 | pregunta | model | hacer_pregunta | P2: un video sobre qué tema te gustaría hacer? → «música» |
| 1414 | pregunta | model | hacer_pregunta | P3: En un trabajo grupal, ¿qué rol te sentirías más cómodo llevando a cabo? → «Ninguna mucho. A mí me gusta música, videos, varias cosas.» |
| 5070 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | marketing-digital-y-publicidad (Buen equilibrio práctico): Te gusta crear contenido como videos, y este programa técnico de 3 años te da herramientas para eso sin mucha presión económica.<br>diseno-grafico (Alternativa a explorar): Tu creatividad en música y videos se conecta con diseñar gráficos, una carrera universitaria que también tiene opciones de beca.<br>ciencias-de-la-comunicacion (Buen equilibrio práctico): Te gusta escuchar y crear contenido, y esta carrera te permite estudiar sin pagar si tienes opción pública o beca. |

## P01 sin perfil

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1400 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un sábado libre? → «Ninguna mucho. A mí me gusta tecnología, programar, videojuegos.» |
| 1313 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal con amigos, ¿qué rol te gustaría asumir? → «programar» |
| 2566 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿Prefieres estudiar algo corto (3 años) o una carrera larga (5+ años)? → «carrera corta para trabajar pronto. Mi familia puede pagar hasta S/ 800 al mes.» |
| 9668 | recomendaciones | model | puntuar_carreras → puntuar_carreras → emitir_recomendaciones → emitir_recomendaciones | redes-y-computacion-en-la-nube (Buen equilibrio práctico): Te gusta tecnología y este programa técnico de 3 años coincide con ese interés.<br>desarrollo-de-software (Buen equilibrio práctico): Tu gusto por programar encaja bien con este programa técnico de 3 años.<br>ingenieria-de-sistemas (Alternativa a explorar): Si tu familia puede llegar a S/ 2,200 al mes, esta carrera universitaria de 5 años también coincide con tu interés en tecnología. |

## Mini-chat (career_qa)

| ms | fuente | herramientas | pregunta | respuesta |
|---|---|---|---|---|
| 1978 | model | consultar_ficha_carrera → responder_estudiante | C01: ¿Cuál es la diferencia con Ingeniería de Software? | La diferencia es que Ingeniería de Sistemas diseña todo el sistema tecnológico de una empresa, mientras que Ingeniería de Software se enfoca en construir aplicaciones web y móviles. Ambas son carreras universitarias de 5 años con salidas laborales relacionadas al desarrollo tecnológico. |
| 1828 | model | responder_estudiante | C01: ¿Necesito ser un genio en matemática para empezar? | No, no necesitas ser un genio. La ficha dice que solo se requiere secundaria completa y pasar el examen de admisión. Los cursos del colegio relacionados son matemática e inglés, pero eso es para tener las bases, no para demostrar genialidad. |
| 2068 | model | responder_estudiante | C11: ¿Por qué dura 7 años y qué implica el examen de admisión? | La carrera dura 7 años para formarte en diagnosticar, acompañar pacientes y tomar decisiones clínicas complejas. El examen de admisión es muy competitivo porque hay mucha gente interesada en estudiar medicina. La ficha no detalla los requisitos específicos del examen, así que te sugiero preguntar en la institución educativa sobre cómo se evalúa esa parte. |
| 3376 | model | consultar_ficha_carrera → consultar_ficha_carrera → consultar_ficha_carrera → responder_estudiante | C11: ¿Qué otras carreras de salud duran menos tiempo? | Enfermería y Nutrición y Dietética son carreras universitarias de 5 años, menos que Medicina Humana (7 años). Administración de Empresas técnica es de 3 años, pero no es de salud. ¿Te gustaría ver más opciones técnicas o de salud? |
| 1269 | model | responder_estudiante | C27: ¿Puedo trabajar al terminar los 3 años? | Sí, al terminar los 3 años puedes trabajar en programación, soporte de aplicaciones o pruebas de software. La pensión va desde S/ 0 hasta S/ 900/mes según la opción elegida. |
| 2469 | model | consultar_ficha_carrera → responder_estudiante | C27: ¿Cómo se compara en costo con Ingeniería de Software? | El Desarrollo de Software es un programa técnico de 3 años, mientras que la Ingeniería de Software es una carrera universitaria de 5 años. La pensión en el técnico va desde S/ 0 hasta S/ 900/mes, y en la ingeniería entre S/ 900 y S/ 2.500/mes. |
| 2136 | model | consultar_ficha_carrera → responder_estudiante | C32: ¿Pesa mucho tener notas bajas en letras para esta carrera? | La ficha dice que necesitas secundaria completa y una evaluación de ingreso, pero no menciona notas bajas en letras. Te sugiero preguntar en el colegio sobre los requisitos específicos de esa evaluación. |
| 1692 | model | responder_estudiante | C32: ¿Dónde trabajan además de talleres pequeños? | Además de talleres pequeños, los estudiantes de Mecatrónica Automotriz pueden trabajar en concesionarios y flotas de transporte. La ficha menciona estas tres opciones principales: diagnóstico automotriz, talleres y concesionarios. |
| 1619 | model | responder_estudiante | C37: ¿Puedo trabajar como asistente contable antes de terminar? | La ficha no menciona si puedes trabajar antes de terminar, pero sí que en 3 años aprendes a llevar caja y planillas. Te sugiero preguntar en la institución sobre prácticas o trabajos durante el curso. |
| 1859 | model | consultar_ficha_carrera → responder_estudiante | C37: ¿Qué pasa si quiero luego sacar título universitario? | La carrera técnica de 3 años te da base para trabajar en caja o planillas. Si luego quieres título universitario, la carrera de contabilidad es de 5 años y también requiere secundaria completa. Así podrías continuar con más estudios después de tu experiencia práctica. |
