# Worky V7 · estado del frontend

## Experiencia implementada

- [x] Conservar el frontend Next.js existente fuera de `Worky-MASTER`; mantener la mascota y los recursos originales.
- [x] Preservar el hero, el mapa de ocho áreas, las 40 carreras del catálogo, el canvas profesional, las rutas guardadas y el diseño responsive ya existente.
- [x] Reemplazar los paneles claros de Inicio por superficies oscuras con acentos turquesa/violeta y tarjetas distinguibles para estudiante y familiar.
- [x] Rediseñar el modo familiar como espacio de acompañamiento con privacidad visible, selector de carreras, estados vacíos, tarjetas comparables y preguntas guiadas.
- [x] Mostrar privacidad antes de responder: el chat y el perfil viven en el estado de la pestaña; solo se persisten identificadores de carreras favoritas en `localStorage`.
- [x] Añadir información de privacidad accesible desde el encabezado y confirmar antes de borrar respuestas, perfil, favoritos, visitas y datos compartidos.
- [x] Evitar guardar o compartir texto libre del chat. El modo familiar comienza sin información privada; compartir carreras elegidas una a una y elecciones rápidas requiere confirmación explícita. Se puede retirar lo compartido.
- [x] Mostrar en modo familiar tipo de formación, duración, costo referencial, cursos, requisitos y salidas laborales del catálogo; incluir comparación y preguntas para conversar.
- [x] Añadir tres simulaciones educativas de tres pasos: investigación tecnológica, diseño de arquitectura/ingeniería y organización de una feria de negocios. Incluyen progreso, decisiones, feedback, reinicio y retorno al escenario; no producen puntajes ni recomiendan carreras.
- [x] No modificar los contratos ni la ruta del backend. Los resultados sin payload siguen identificados como demostración y no como recomendaciones del agente.
- [x] Usar controles táctiles accesibles, navegación inferior en móvil, estados de foco y preferencia de movimiento reducido.

## Verificación

- [x] Probar privacidad, Escape/cierre, cancelación del reinicio, consentimiento familiar, estado familiar vacío y ejercicios de Arquitectura y Negocios en navegador.
- [x] Comprobar ausencia de overflow horizontal y visibilidad de navegación móvil en 360, 390, 430, 768, 1024 y 1440 px, incluyendo Inicio y modo familiar.
- [x] Ejecutar typecheck, build de producción y suite completa: 123 pruebas aprobadas.
- [ ] Auditoría completa de contraste, teclado, lector de pantalla y rendimiento.
- [ ] Conectar y validar recomendaciones del servicio cuando el equipo de backend habilite el flujo y acuerde el tratamiento de datos.
- [ ] Confirmar vigencia, fuentes y disponibilidad de audio SOL antes de mostrar afirmaciones o narraciones reales.

## Navegación cinematográfica · HACK[CIS] UNI 2026

- [x] Cinematic Page Reveal con hero escalonado, máscara de texto, camino SVG y parallax de puntero.
- [x] Shared Element Transition entre tarjetas de carreras y la cabecera del escenario profesional.
- [x] Camera Flight entre las ocho islas con enfoque por spring y retorno al archipiélago.
- [x] Chat-to-World Morph de Worky entre el cierre de conversación y las rutas sugeridas.
- [x] Scroll Storytelling progresivo en las secciones de la landing, con fallback sin `animation-timeline`.
- [x] Portal Transition al entrar en una profesión mediante máscara circular expansiva.
- [x] Focus Transition en hotspots, imagen del escenario y panel informativo.
- [x] Stagger Animation en hero, recomendaciones y tarjetas vocacionales.
- [x] Animated Paths en hero, archipiélago, escenario y ruta personal.
- [x] Mobile Bottom Sheet para explorar carreras de una isla sin abandonar el mapa.
- [x] Microinteracciones, underline animado, spring motion y tilt sutil solo en dispositivos con hover.
- [x] Movimiento reducido, pausa manual de efectos, controles táctiles y navegación móvil persistente.

### Comprobaciones de esta iteración

- [x] TypeScript sin errores y build de producción completado.
- [x] Suite completa: 123 pruebas aprobadas.
- [x] Flujo visual en escritorio: hero → mapa → isla → portal profesional → hotspot.
- [x] Flujo visual en móvil (390 × 844): hero, navegación inferior, bottom sheet y chat → resultados.
- [x] Sin errores de consola durante los recorridos verificados.
- [ ] El verificador de assets completo continúa reportando 240 recursos editoriales pendientes; es una deuda preexistente del catálogo y no bloquea los assets actuales de Worky V6.

## Coordinación de infraestructura para la integración

- Desplegar el frontend y el backend como servicios separados; definir quién mantiene cada despliegue, los dominios y el monitoreo.
- Preferir llamadas del frontend a una ruta servidor de Next.js y mantener la URL privada del servicio en una variable de entorno de servidor, por ejemplo `WORKY_BACKEND_URL`. No exponer claves ni credenciales con variables `NEXT_PUBLIC_*`.
- Si el navegador debe llamar a otro origen, acordar HTTPS, autenticación apropiada y una lista CORS limitada a los dominios de Worky; no habilitar comodines en producción.
- Mantener el acceso a la base de datos exclusivamente en el backend. No incluir credenciales, consultas ni acceso directo a la base en el bundle del navegador.
- Acordar versión y compatibilidad del contrato de recomendaciones, errores, límites de petición, tiempos de espera y pruebas de integración antes de activar la conexión.
- Evitar registrar texto libre, identificadores personales o contenido de menores en telemetría y logs; definir retención, borrado y responsables antes de recopilar datos.
- Validar disponibilidad y seguridad del servicio (TLS, cabeceras, límites de uso y monitoreo) con el equipo responsable antes de una publicación pública.

El README y el backend no se modificaron en este trabajo.
