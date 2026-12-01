# Evaluación del agente Worky

Generado: 2026-12-01T08:17:23.154Z · Modelo: `qwen3.5:4b` · Proveedor: `ollama`

Conversación simulada: el "estudiante" elige la opción rápida más cercana a sus intereses y, en la restricción práctica, responde con su preferencia y presupuesto del CSV de perfiles.

## Resumen

- Pregunta (discovery): mediana 1738 ms · p90 3035 ms · máx 3535 ms (n=36)
- Recomendación final: mediana 6204 ms · p90 6811 ms · máx 7522 ms (n=11)
- Mini-chat (career_qa): mediana 1824 ms · p90 3541 ms · máx 3541 ms (n=10)

| Caso | Preguntas | Turnos del modelo | Respaldo | Latencia media pregunta | Latencia recomendación | Recomendaciones |
|---|---|---|---|---|---|---|
| P01 | 4 | 4/5 | 1 | 7822 ms | 6617 ms | Desarrollo de Software, Redes y Computación en la Nube, Ingeniería de Sistemas |
| P02 | 4 | 5/5 | 0 | 2024 ms | 6811 ms | Enfermería, Nutrición y Dietética, Enfermería Técnica |
| P03 | 3 | 4/4 | 0 | 2324 ms | 6092 ms | Diseño y Desarrollo Web, Arquitectura, Desarrollo de Software |
| P04 | 3 | 4/4 | 0 | 2270 ms | 6367 ms | Turismo y Hotelería, Negocios Internacionales, Trabajo Social |
| P05 | 3 | 4/4 | 0 | 2099 ms | 6204 ms | Administración de Empresas (técnica), Administración, Marketing |
| P06 | 3 | 4/4 | 0 | 2385 ms | 6619 ms | Mecatrónica Automotriz, Electrónica y Automatización Industrial, Soporte de Tecnologías de la Información |
| P07 | 4 | 5/5 | 0 | 1837 ms | 7522 ms | Ingeniería Ambiental, Medicina Humana, Ingeniería de Minas |
| P08 | 4 | 5/5 | 0 | 1705 ms | 5293 ms | Derecho, Economía, Trabajo Social |
| P09 | 3 | 4/4 | 0 | 1560 ms | 5166 ms | Contabilidad, Contabilidad (técnica), Economía |
| P10 | 3 | 4/4 | 0 | 1846 ms | 5144 ms | Ciencias de la Comunicación, Marketing Digital y Publicidad, Desarrollo de Software |
| P01 sin perfil | 3 | 4/4 | 0 | 1558 ms | 5262 ms | Mecatrónica Automotriz, Electrónica y Automatización Industrial, Desarrollo de Software |

## P01

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 3060 | pregunta | model | hacer_pregunta | P1: Imagina que un sábado tienes tiempo libre para aprender algo nuevo... ¿qué te llama más la atención? → «programar videojuegos» |
| 1592 | pregunta | model | hacer_pregunta | P2: un proyecto de equipo en clase, ¿qué rol prefieres asumir? → «programar» |
| 1627 | pregunta | model | hacer_pregunta | P3: si tienes un proyecto de videojuegos, ¿qué te gusta más hacer? → «programar» |
| 25010 | pregunta | fallback |  | P4: ¿Dónde te imaginas trabajando? → «Ninguna mucho. A mí me gusta tecnología, programar, videojuegos.» |
| 6617 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | desarrollo-de-software (Afinidad muy alta): Te gusta programar y crear aplicaciones, y es un programa técnico de 3 años con opción pública.<br>redes-y-computacion-en-la-nube (Buen equilibrio práctico): Tu interés en tecnología te lleva a esta carrera técnica de 3 años, también con opción pública.<br>ingenieria-de-sistemas (Alternativa a explorar): Si quieres una carrera universitaria de 5 años, esta se alinea con tu gusto por la tecnología y tiene opción pública. |

## P02

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1807 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un sábado libre? → «ayudar a alguien» |
| 1682 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal con amigos, ¿qué harías? → «ayudar a los demás» |
| 2882 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿Qué harías en un sábado libre? → «ayudar a alguien» |
| 1724 | pregunta | model | hacer_pregunta | P4: un proyecto de ciencias, ¿qué te gustaría investigar? → «salud» |
| 6811 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | enfermeria (Afinidad muy alta): Te apasiona la salud y ayudar a personas. Es una carrera de 5 años con opción pública o beca.<br>nutricion-y-dietetica (Buen equilibrio práctico): Tu interés en deporte y salud te atrae. También es de 5 años, pero puedes empezar a trabajar antes.<br>enfermeria-tecnica (Alternativa a explorar): Es un programa técnico de 3 años que combina lo que te gusta: salud y ayudar. Es más corto. |

## P03

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 2016 | pregunta | model | hacer_pregunta | P1: ¿Qué harías si un sábado libre querías crear algo visual para compartir? → «Dibujar o diseñar» |
| 1754 | pregunta | model | hacer_pregunta | P2: ...y si tuvieras que explicar una idea compleja a tus amigos con dibujos? → «Usar dibujos» |
| 3202 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: ¿Qué harías si tuvieras que presentar una idea nueva a un grupo? → «Usar dibujos» |
| 6092 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | diseno-y-desarrollo-web (Buen equilibrio práctico): Te gusta diseñar y crear cosas visuales, algo que se usa mucho hoy en día.<br>arquitectura (Alternativa a explorar): Tu interés en el diseño te lleva a diseñar espacios y proyectos creativos.<br>desarrollo-de-software (Buen equilibrio práctico): Te gusta crear aplicaciones, algo que combina tu creatividad con tecnología. |

## P04

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1834 | pregunta | model | hacer_pregunta | P1: Un sábado libre, ¿qué harías si tu familia te da dinero para salir? → «Viajar con amigos» |
| 1942 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal, ¿quién se encarga de buscar información y conectar con otros grupos? → «Ninguna mucho. A mí me gusta idiomas, viajar, atender personas.» |
| 3035 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: un proyecto escolar sobre un país extranjero... ¿qué harías? → «Ninguna mucho. A mí me gusta idiomas, viajar, atender personas.» |
| 6367 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | turismo-y-hoteleria (Afinidad muy alta): Te apasiona viajar y atender personas, y es un programa técnico de 3 años con opción pública o beca.<br>negocios-internacionales (Buen equilibrio práctico): Tu interés en idiomas y viajar se alinea bien con esta carrera universitaria internacional.<br>trabajo-social (Alternativa a explorar): Te gusta atender personas, y es una carrera universitaria de 5 años con opción pública o beca. |

## P05

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1641 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer en un proyecto grupal? → «organizar» |
| 2952 | pregunta | model | hacer_pregunta → hacer_pregunta | P2: ¿Qué harías en un sábado libre? → «organizar una fiesta» |
| 1705 | pregunta | model | hacer_pregunta | P3: Si organizas una fiesta, ¿qué te preocupa más? → «Ninguna mucho. A mí me gusta negocios, emprender, liderar.» |
| 6204 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | administracion-de-empresas-tecnica (Buen equilibrio práctico): Te gusta organizar y emprender, y es un programa técnico de 3 años que puedes hacer mientras trabajas.<br>administracion (Afinidad muy alta): Tu interés en liderar y negocios coincide con esta carrera de 5 años donde hay opciones gratuitas.<br>marketing (Alternativa a explorar): Te gusta los negocios, y el marketing te ayuda a aprender a vender y comunicar ideas. |

## P06

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1882 | pregunta | model | hacer_pregunta | P1: Si un sábado libre te quedas en casa y tienes que arreglar algo, ¿qué haces primero? → «miré el manual» |
| 1738 | pregunta | model | hacer_pregunta | P2: un amigo te pide ayuda con una tarea compleja, ¿cómo le ayudas? → «Ninguna mucho. A mí me gusta máquinas, reparar equipos, autos.» |
| 3535 | pregunta | model | hacer_pregunta → hacer_pregunta | P3: en un trabajo grupal, ¿cómo te organizas para que todo salga bien? → «me pongo a trabajar solo» |
| 6619 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | mecatronica-automotriz (Afinidad muy alta): Te gusta reparar equipos y autos, y este programa técnico de 3 años coincide con esos intereses.<br>electronica-y-automatizacion-industrial (Buen equilibrio práctico): Te gustan las máquinas y la automatización, un campo donde puedes aplicar tu gusto por arreglar cosas.<br>soporte-de-tecnologias-de-la-informacion (Alternativa a explorar): Te gusta reparar equipos, y este programa técnico te enseña a cuidar y solucionar problemas tecnológicos. |

## P07

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1983 | pregunta | model | hacer_pregunta | P1: Un sábado libre en Iquitos, ¿qué harías si pudieras explorar algo nuevo? → «Leer sobre el medio ambiente» |
| 1661 | pregunta | model | hacer_pregunta | P2: Si leeras un libro sobre el medio ambiente, ¿qué te gustaría investigar más? → «Ninguna mucho. A mí me gusta medio ambiente, naturaleza, investigar.» |
| 1723 | pregunta | model | hacer_pregunta | P3: En un trabajo grupal sobre la selva, ¿cómo ayudarías a tu equipo? → «Ninguna mucho. A mí me gusta medio ambiente, naturaleza, investigar.» |
| 1981 | pregunta | model | hacer_pregunta | P4: Si pudieras elegir una carrera en Iquitos por tus gustos, ¿cuál sería? → «Ingeniería ambiental» |
| 7522 | recomendaciones | model | puntuar_carreras → consultar_ficha_carrera → consultar_ficha_carrera → consultar_ficha_carrera → emitir_recomendaciones | ingenieria-ambiental (Afinidad muy alta): Te apasiona el medio ambiente y la naturaleza, y esta carrera te permite investigar esos temas.<br>medicina-humana (Buen equilibrio práctico): Tu interés en investigar se conecta con estudiar cómo funciona el cuerpo humano.<br>ingenieria-de-minas (Alternativa a explorar): Te gusta la naturaleza y el trabajo de campo, y esta carrera combina ambos intereses. |

## P08

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1860 | pregunta | model | hacer_pregunta | P1: Si un sábado libre leen un libro sobre sociedad y debaten en casa, ¿qué les llama más la atención? → «Ninguna mucho. A mí me gusta debatir, leer, sociedad.» |
| 1780 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal sobre un problema social, ¿quién se encarga de redactar y defender la idea? → «El mejor redactor» |
| 1470 | pregunta | model | hacer_pregunta | P3: ¿Qué tipo de noticias o temas sociales le gustaría investigar o escribir sobre? → «Ninguna mucho. A mí me gusta debatir, leer, sociedad.» |
| 1710 | pregunta | model | hacer_pregunta | P4: Si investiga un tema social, ¿qué método prefiere: entrevistas a personas o analizar documentos? → «Ninguna mucho. A mí me gusta debatir, leer, sociedad.» |
| 5293 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | derecho (Afinidad muy alta): Te apasiona debatir y leer sobre temas sociales, algo clave en esta carrera.<br>economia (Buen equilibrio práctico): Estudia sociedad y cómo funciona el mundo, con tus habilidades de análisis y redacción.<br>trabajo-social (Alternativa a explorar): Te permite trabajar directamente en problemas sociales, usando tu capacidad para argumentar y escribir. |

## P09

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1673 | pregunta | model | hacer_pregunta | P1: Si un sábado libre tienes que organizar una lista de compras para tu familia... ¿qué harías? → «Mejor la ordeno yo» |
| 1516 | pregunta | model | hacer_pregunta | P2: En un trabajo grupal, si alguien no cumple su parte, ¿qué haces? → «Ninguna mucho. A mí me gusta números, orden, analizar.» |
| 1490 | pregunta | model | hacer_pregunta | P3: Si tienes que calcular cuánto te falta para ahorrar un viaje... ¿qué sientes? → «Ninguna mucho. A mí me gusta números, orden, analizar.» |
| 5166 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | contabilidad (Afinidad muy alta): Te gustan los números y el orden, y esta carrera tiene opción pública o beca.<br>contabilidad-tecnica (Buen equilibrio práctico): También te gustan los números y el orden, y es un programa técnico de 3 años con opción pública o beca.<br>economia (Alternativa a explorar): Te gusta analizar, y esta carrera tiene opción pública o beca. |

## P10

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1524 | pregunta | model | hacer_pregunta | P1: ¿Qué te gustaría hacer un sábado libre? → «escuchar música» |
| 2543 | pregunta | model | hacer_pregunta → hacer_pregunta | P2: ¿Qué harías en un trabajo grupal en clase? → «hacer un video corto» |
| 1472 | pregunta | model | hacer_pregunta | P3: ¿Qué te gustaría hacer si tienes un proyecto de arte en clase? → «grabar un video» |
| 5144 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | ciencias-de-la-comunicacion (Afinidad muy alta): Te gusta contar historias y crear videos, algo central en esta carrera.<br>marketing-digital-y-publicidad (Buen equilibrio práctico): Tu creatividad se usa para hacer contenido digital, y el programa es más corto.<br>desarrollo-de-software (Alternativa a explorar): Te gusta crear aplicaciones, algo que combina tu curiosidad con tecnología. |

## P01 sin perfil

| ms | tipo | fuente | herramientas | detalle |
|---|---|---|---|---|
| 1595 | pregunta | model | hacer_pregunta | P1: ¿Qué te gusta más hacer en tu tiempo libre? → «jugar videojuegos» |
| 1447 | pregunta | model | hacer_pregunta | P2: un sábado libre… ¿qué harías tú? → «juego videojuegos» |
| 1631 | pregunta | model | hacer_pregunta | P3: ¿cuántos años quieres estudiar y si tu familia puede pagar la pensión o necesitas opción pública/beca? → «carrera corta para trabajar pronto. Mi familia puede pagar hasta S/ 800 al mes.» |
| 5262 | recomendaciones | model | puntuar_carreras → emitir_recomendaciones | mecatronica-automotriz (Afinidad muy alta): Te gustan los autos y las máquinas, y este programa técnico de 3 años combina ambos intereses.<br>electronica-y-automatizacion-industrial (Buen equilibrio práctico): También te apasionan las máquinas, y este programa técnico de 3 años es una buena opción práctica.<br>desarrollo-de-software (Alternativa a explorar): Es un programa técnico de 3 años con opción pública o beca que se ajusta a tu presupuesto. |

## Mini-chat (career_qa)

| ms | fuente | herramientas | pregunta | respuesta |
|---|---|---|---|---|
| 3541 | model | consultar_ficha_carrera → responder_estudiante → responder_estudiante | C01: ¿Cuál es la diferencia con Ingeniería de Software? | La Ingeniería de Sistemas es más amplia: diseña todo el sistema tecnológico de una empresa, mientras que la de Software se enfoca en construir aplicaciones web y móviles. Ambas son carreras del mismo tipo y requieren secundaria completa para ingresar. Según la ficha oficial: Ingeniería de Sistemas: 5 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 2,200/mes. Ingeniería de Software: 5 años; pensión (lo que se paga por estudiar): Entre S/ 900 y S/ 2,500/mes. |
| 1333 | model | responder_estudiante | C01: ¿Necesito ser un genio en matemática para empezar? | No, no necesitas ser un genio. La ficha dice que solo se requiere haber terminado la secundaria completa y pasar un examen de admisión. |
| 1286 | model | responder_estudiante | C11: ¿Por qué dura 7 años y qué implica el examen de admisión? | La carrera es larga porque forma profesionales para diagnosticar enfermedades y tomar decisiones clínicas complejas, lo que requiere una formación profunda. El examen de admisión es muy competitivo, pero solo necesitas secundaria completa para postular. Según la ficha oficial: Medicina Humana: 7 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 4,500/mes. |
| 2259 | model | consultar_ficha_carrera → consultar_ficha_carrera → responder_estudiante | C11: ¿Qué otras carreras de salud duran menos tiempo? | Hay otras carreras de salud que duran menos tiempo, como enfermería o nutrición y dietética. Ambas son más cortas que Medicina Humana y tienen opciones públicas para estudiar sin pagar mucho. Según la ficha oficial: Medicina Humana: 7 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 4,500/mes. Enfermería: 5 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 1,800/mes. Nutrición y Dietética: 5 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 1,900/mes. |
| 2838 | model | responder_estudiante → consultar_ficha_carrera → responder_estudiante | C27: ¿Puedo trabajar al terminar los 3 años? | Sí, al terminar la carrera tienes salida laboral directa en áreas como programación, soporte de aplicaciones y pruebas de software. La carrera está enfocada para que te insertes pronto en el mundo tecnológico. Según la ficha oficial: Desarrollo de Software: 3 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 900/mes. |
| 1824 | model | consultar_ficha_carrera → responder_estudiante | C27: ¿Cómo se compara en costo con Ingeniería de Software? | El Desarrollo de Software es más corto que la Ingeniería de Software, pero tiene opción pública y puede ser más accesible. Ambas carreras te llevan a trabajar en tecnología, aunque el primero se enfoca más directo en programar aplicaciones. Según la ficha oficial: Desarrollo de Software: 3 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 900/mes. Ingeniería de Software: 5 años; pensión (lo que se paga por estudiar): Entre S/ 900 y S/ 2,500/mes. |
| 1617 | model | responder_estudiante | C32: ¿Pesa mucho tener notas bajas en letras para esta carrera? | La ficha indica que se requiere secundaria completa y una evaluación de ingreso, pero no especifica si las notas bajas son un problema. Te sugiero preguntar directamente en la institución sobre los requisitos específicos para esta carrera técnica. |
| 1599 | model | responder_estudiante | C32: ¿Dónde trabajan además de talleres pequeños? | Además de los talleres pequeños, también puedes trabajar en concesionarios o empresas que manejan flotas de vehículos. La ficha indica que las salidas laborales incluyen diagnósticos y reparaciones en estos lugares más grandes. |
| 1177 | model | responder_estudiante | C37: ¿Puedo trabajar como asistente contable antes de terminar? | Sí, puedes empezar a trabajar en tareas de caja o planillas mientras estudias, pero la formación completa te dará más seguridad para manejar todo el apoyo contable. |
| 2192 | model | consultar_ficha_carrera → responder_estudiante | C37: ¿Qué pasa si quiero luego sacar título universitario? | Sí, puedes continuar con la carrera de Contabilidad universitaria. Es más larga que la técnica, pero te da una formación más amplia para trabajar en auditoría o tributación. La decisión final es tuya y la de tu familia. Según la ficha oficial: Contabilidad (técnica): 3 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 700/mes. Contabilidad: 5 años; pensión (lo que se paga por estudiar): Desde S/ 0 (opción pública/beca) hasta S/ 1,800/mes. |
