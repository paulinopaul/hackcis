# Guía de mantenimiento del frontend de Worky

Clona el repositorio y cambia a `frontend`. Ejecuta `npm ci` y `npm run dev` con Node.js 22 o superior. Abre [localhost:3000](http://localhost:3000).

## Dónde tocar el código

| Quiero cambiar… | Punto de entrada |
| --- | --- |
| Inicio, preguntas del chat, mapa, fichas, Mi ruta o Familias | [WorkyWorkspace.tsx](../src/features/worky/components/WorkyWorkspace.tsx) |
| Estilos, puntos de quiebre, panel inferior móvil y efectos CSS | [globals.css](../src/app/globals.css) |
| Cómo se seleccionan las rutas de muestra o se interpreta el resultado del agente | [recommendations.ts](../src/features/worky/lib/recommendations.ts) |
| Ejercicios profesionales | [CareerActivity.tsx](../src/features/worky/components/CareerActivity.tsx) y [careerActivities.ts](../src/features/worky/components/careerActivities.ts) |
| Diálogos, narración o arte genérico de tarjetas | [WorkyDialog.tsx](../src/features/worky/components/WorkyDialog.tsx), [CareerNarration.tsx](../src/features/worky/components/CareerNarration.tsx) y [CareerArtwork.tsx](../src/features/worky/components/CareerArtwork.tsx) |
| Catálogo y perfiles ficticios | [CSV de carreras](../manantial-carreras.csv), [CSV de perfiles](../manantial-perfiles.csv) y `npm run sync:data` |

## Cómo fluye el estado

[La página raíz](../src/app/page.tsx) monta `WorkyWorkspace`. Las pantallas son vistas internas del componente, así que el chat, el perfil ficticio, los filtros y el progreso se conservan al navegar dentro de la pestaña. El workspace recuerda el scroll por vista. Al recargar, solo se recuperan los identificadores de favoritas desde `localStorage`, en la clave `worky.saved-careers`.

La página raíz monta el workspace sin `recommendationPayload`, por lo que la interfaz usa rutas de muestra. El adaptador `mapRecommendationPayload` permite presentar un resultado recibido bajo el contrato del agente. La conexión de la conversación web con [la ruta API](../src/app/api/chat/route.ts) queda pendiente. Para integrarla, revisen el contrato descrito en el [README](../README.md) y validen el flujo de datos y el consentimiento antes de enviar respuestas.

## Añadir una ilustración interactiva

1. Guarda el WebP en [public/assets/worky-v6](../public/assets/worky-v6). Si es una portada, usa la subcarpeta `tarjetas`.
2. En el workspace, usa el ID estable de la carrera en `RESULT_ART` para la portada o `FEATURED_SCENES` para un escenario propio. `AREA_SCENES` define los escenarios compartidos.
3. Añade en `SCENE_POINTS` las coordenadas X e Y en porcentaje y la etiqueta de cada objeto. Respeta el orden de `unDiaEnLaVida` del catálogo. Ajusta la proporción del canvas a la ilustración para conservar la alineación de los puntos.
4. Revisa los tres puntos en escritorio y móvil, con zoom y con el control «Pausar efectos». Verifica también el regreso a Resultados o al mapa.

Sistemas, Ciencia de Datos y Ciberseguridad ya tienen escenario propio. El resto combina escenas de área y algunas ilustraciones específicas. El verificador `npm run verify:assets` audita el paquete editorial de imágenes y audio por carrera, que todavía está incompleto. Los recursos actuales de la demo viven en `worky-v6`.

## Antes de compartir cambios

- Ejecuta `npm run typecheck`, `npm test` y `npm run build`.
- Prueba el flujo de cuatro preguntas, abre una ruta, activa un hotspot, vuelve a resultados y guarda una favorita. Abre también el panel de islas en móvil.
- Si cambias el texto o la apariencia de una pantalla documentada, actualiza sus capturas en [docs/capturas](capturas).
