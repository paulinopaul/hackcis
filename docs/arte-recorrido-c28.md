# Brief Oficial de Arte y Sistema de Prompts — Worky

## Recorrido inmersivo para las 40 carreras

Las 40 carreras usan el mismo recorrido inmersivo, con paletas y selecciones de arte por carrera. `src/features/worky/lib/career-ascii-map.ts` define seis piezas distintas por carrera: portada, tres momentos del día, estudio y familia. El reproductor carga cada escena cuando se acerca al área visible y muestra un fotograma fijo al pausar los efectos, con movimiento reducido o sin hover.

El hero conserva el orden `hero-isometrico.webp` → `card.webp` → ASCII. Las otras escenas usan su WebP si existe y, si falla la carga, muestran la pieza del registro. C28 conserva su hero fotográfico y usa ASCII en los tres momentos en lugar de los diagramas planos anteriores, que no se borraron. Las calcomanías se distribuyen entre los márgenes de las cinco bandas principales.

La voz de Worky sigue siendo manual. Si falta la grabación del tramo activo, el mismo panel permite leer la transcripción o, cuando el navegador lo admite, escucharla con voz del navegador.

## Hito 1: piloto de cinco carreras

El catálogo abre el recorrido inmersivo para C04, C21, C12, C32 y C28. Cada carrera carga primero `hero-isometrico.webp`, luego `card.webp` y, si ambos faltan, su propia ilustración SVG. El gráfico ligado al scroll es una capa independiente: queda visible y estático al pausar efectos, con movimiento reducido o sin hover.

| Carrera | Lenguaje visual | Archivos entregados |
| --- | --- | --- |
| C04 · Ciberseguridad | Radar SOC verde, alertas ámbar y retícula | Hero y ficha |
| C21 · Derecho | Imprenta jurídica: balanza, papel y filetes borgoña/oro | Hero y ficha |
| C12 · Enfermería | Monitor ECG, ficha clínica y salvia/coral | Hero y ficha |
| C32 · Mecatrónica Automotriz | Transmisión en alambre, cotas y telemetría CAD | Hero y ficha |
| C28 · Redes y Nube | Topología plana azul y blanca, sin diorama de papel | Hero, ficha y `dia-1.webp` a `dia-3.webp` |

Las piezas se exportaron a WebP desde composiciones SVG con `rsvg-convert` e ImageMagick. La balanza usa trazados de VectorCraft; el monitor parte de FigCraft; las vistas CAD proyectan mallas de Blender; la topología de nube parte de un grafo validado en draw.io. Los 13 archivos tienen 1280×720 píxeles y no contienen texto incrustado. El límite por archivo sigue siendo 150 KB.

Worky usa la piel de su área o la mascota base (`2dfc0e02a7c4309f.gif` / `.still.webp`) con tinte CSS. Este hito no agrega grabaciones: cuando no hay audio, el panel conserva el guion escrito.

### Actualización del piloto

Las calcomanías de bitácora aparecen en el hero y en «Un día» sin reemplazar el gráfico ligado al scroll. En el hero, C04 tiene un escáner ASCII; C21, luz cálida y un sello editorial; C12, una lente clínica; C32, ejes CAD; y C28, ondas de red. Al pausar los efectos, activar movimiento reducido o usar una pantalla sin hover, la decoración deja de seguir el puntero y el ASCII conserva una imagen fija. Las ilustraciones WebP se administran por separado.

> Los prompts de papercraft que siguen documentan la dirección anterior; no se aplican al piloto de cinco carreras.

---

## 1. Referencia obligatoria a adjuntar

Adjunta siempre la imagen base oficial de la mascota en **cada** generación (escenas y variantes de personaje):

- `public/assets/worky-v6/2dfc0e02a7c4309f.still.webp`

## 2. Especificación técnica de exportación

- **Proporción y dimensiones:** `16:9`, exportado a **`1280×720`** píxeles (para la mascota independiente `tecnologia.webp`, cuadro limpio con fondo transparente o `#101426`).
- **Formato y peso:** **`.webp`**, **`150 KB` o menos** por archivo.
- **Limpieza:** **cero texto, letras, números, logotipos ni marcas de agua** incrustados.

---

## 3. Prompt base bloqueado (copiar literal en cada generación)

Copia este bloque **sin editar** como encabezado de todos los prompts:

```text
Premium 3D papercraft style, handcrafted folded paper and cardboard textures, isometric miniature diorama with crisp geometric shapes and realistic matte paper materials, soft directional shadows, rich ambient occlusion, cinematic lighting, subtle depth of field, dark cinematic atmosphere. Strict official palette: #101426 (deep night background), #20263D (surfaces and secondary structures), #8662F5 (purple accent), #45D6C0 (turquoise accent), and #F5F1E8 (light neutral paper highlights). Mascot consistency: whenever Worky appears, preserve the exact character silhouette, rounded proportions, simple dot eyes, and folded papercraft construction from the attached reference 2dfc0e02a7c4309f.still.webp, allowing only pose, expression, and career outfit or colour accent changes. Export target: 16:9 widescreen 1280x720 WebP. Avoid: generic cartoon, glossy plastic textures, excessive neon, photorealistic humans, childish aesthetics, visual clutter, text, letters, numbers, logos, or watermarks.
```

---

## 4. Capa de variación por familia de carrera

A continuación del prompt base, agrega **un único bloque** indicando solo el acento principal, los objetos (*props*) y el entorno de la familia:

### Ejemplos completos

- **`Tecnología`** *(acento principal `#45D6C0`)*:
  ```text
  Career family variation (Tecnología): Lead accent #45D6C0 (turquoise) with #8662F5 (purple) secondary highlights. Props: miniature folded-paper server racks, patch cables, network switches, wall ports, laptop screens, and layered cloud nodes. Environment: dark moody Peruvian school computer lab and quiet cloud infrastructure space in #101426 and #20263D cardstock.
  ```
- **`Salud`** *(acento principal `#8662F5`)*:
  ```text
  Career family variation (Salud): Lead accent #8662F5 (purple) with #45D6C0 (turquoise) secondary highlights. Props: folded-paper first-aid kit, stethoscope, blood-pressure cuff, intake desk, and warm clinic lamp. Environment: calm dark-toned neighborhood Peruvian health post (posta médica) interior built from #101426 and #20263D matte cardstock with soft #F5F1E8 paper warmth.
  ```

### Tabla para completar las 6 familias restantes

| Familia (`AreaCarrera`) | Acento principal | Props (objetos en papel) | Entorno (*environment*) |
|---|---|---|---|
| `Ingeniería` | `#45D6C0` | *(por completar)* | *(por completar)* |
| `Industria` | `#45D6C0` | *(por completar)* | *(por completar)* |
| `Negocios` | `#8662F5` | *(por completar)* | *(por completar)* |
| `Sociales y comunicación` | `#8662F5` | *(por completar)* | *(por completar)* |
| `Arte y diseño` | `#8662F5` | *(por completar)* | *(por completar)* |
| `Servicios` | `#8662F5` | *(por completar)* | *(por completar)* |

---

## 5. Slots de C28 (*Redes y Computación en la Nube*) y mascota `tecnologia.webp`

Para cada archivo, concatena: **`[Prompt base bloqueado]` + `[Variación Tecnología]` + `[Oración de escena]`**.

| Slot | Ruta de destino | Oración de escena (anexar al final) |
|---|---|---|
| **Portada** | `public/assets/carreras/redes-y-computacion-en-la-nube/card.webp` | `Scene: wide isometric view of a calm dark Peruvian school computer room in #101426 and #20263D paper layers, featuring a central folded-paper server rack glowing softly in #45D6C0 turquoise connected to a layered cloud node.` |
| **Momento 1** | `public/assets/carreras/redes-y-computacion-en-la-nube/dia-1.webp` | `Scene: two folded-paper desktop workstations side by side in the school lab—one screen dark/offline with a muted #8662F5 indicator, the other lit calmly in #45D6C0—while a stylized paper-cut young technician compares both.` |
| **Momento 2** | `public/assets/carreras/redes-y-computacion-en-la-nube/dia-2.webp` | `Scene: close isometric diorama of folded-paper hands tracing a #45D6C0 network patch cable from a desk into a wall port and compact switch box with tiny #45D6C0 and #8662F5 status lights.` |
| **Momento 3** | `public/assets/carreras/redes-y-computacion-en-la-nube/dia-3.webp` | `Scene: the same dark-toned school computer room now restored online, desktop screens glowing cleanly in #45D6C0 and #F5F1E8 paper highlights, linked neatly to the overhead cloud node so class can continue.` |
| **Mascota Tecnología** | `public/assets/worky-v6/mascota/tecnologia.webp` | `Character shot: isolated full-body view of Worky matching attached reference 2dfc0e02a7c4309f.still.webp, dressed in a clean #45D6C0 turquoise network-technician vest and tiny headset/tool pouch with #8662F5 trim, friendly welcoming pose on a transparent or solid #101426 background.` |

---

## 6. Recursos por composición

La página de cada carrera usa una de dos composiciones según su familia (`AreaCarrera`):

- **`isometric-split`** (`Tecnología`, `Ingeniería`, `Industria`): hero en dos columnas con un diorama isométrico protagonista a la derecha. Orden de carga del hero: **`hero-isometrico.webp` → `card.webp` → SVG dibujado (`CloudRack`)**.
- **`editorial-arch`** (`Salud`, `Negocios`, `Sociales y comunicación`, `Arte y diseño`, `Servicios`): composición editorial con arco orgánico. Orden de carga del hero: **`card.webp` → SVG dibujado**.

### Tabla unificada de slots por composición

| Slot | Ruta | Composición que lo usa | Prioridad / respaldo |
|---|---|---|---|
| **Hero isométrico** *(nuevo)* | `public/assets/carreras/<slug>/hero-isometrico.webp` | `isometric-split` | 1.º en el hero; si falta cae a `card.webp` |
| **Portada** | `public/assets/carreras/<slug>/card.webp` | Ambas | 2.º en `isometric-split`, 1.º en `editorial-arch`; si falta cae a SVG |
| **Momento 1–3** | `public/assets/carreras/<slug>/dia-1.webp` .. `dia-3.webp` | Ambas | Cada paso del día; si falta cae a SVG (`Lab`) |
| **Mascota de familia** | `public/assets/worky-v6/mascota/<familia>.webp` | Ambas | Narrador flotante; si falta cae a mascota base con tinte CSS |

### Prompt completo para `hero-isometrico.webp` de C28

```text
Premium 3D papercraft style, handcrafted folded paper and cardboard textures, isometric miniature diorama with crisp geometric shapes and realistic matte paper materials, soft directional shadows, rich ambient occlusion, cinematic lighting, subtle depth of field, dark cinematic atmosphere. Strict official palette: #101426 (deep night background), #20263D (surfaces and secondary structures), #8662F5 (purple accent), #45D6C0 (turquoise accent), and #F5F1E8 (light neutral paper highlights). Mascot consistency: whenever Worky appears, preserve the exact character silhouette, rounded proportions, simple dot eyes, and folded papercraft construction from the attached reference 2dfc0e02a7c4309f.still.webp, allowing only pose, expression, and career outfit or colour accent changes. Export target: 16:9 widescreen 1280x720 WebP. Avoid: generic cartoon, glossy plastic textures, excessive neon, photorealistic humans, childish aesthetics, visual clutter, text, letters, numbers, logos, or watermarks. Scene: single centered isometric diorama of stacked folded-paper server blocks, a layered disc stack, a folded cloud node, and a compact router, wired together with thin folded-paper cables over a #101426 void with generous negative space, lit by a cool #45D6C0 turquoise rim light and a soft #8662F5 purple bounce, transparent or #101426 background.
```

### Guía rápida de props y entorno para el hero del resto de familias

| Familia | Composición | Props de hero en papel | Entorno (*environment*) |
|---|---|---|---|
| `Ingeniería` | `isometric-split` | Maqueta de puente o planta modular, engranajes, circuito plegado y plano enrollado en `#45D6C0` y `#20263D` | Vacío isométrico `#101426` con luz de borde `#45D6C0` y rebote `#8662F5` |
| `Industria` | `isometric-split` | Brazo robótico compacto, faja transportadora, tablero de control y sensores conectados | Taller técnico oscuro en `#101426` y `#20263D` con acento `#45D6C0` |
| `Salud` | `editorial-arch` | Botiquín plegado, estetoscopio, tensiómetro, carpeta clínica y lámpara cálida en `#F5F1E8` | Posta médica serena en cartulina `#101426` y `#20263D` con acento `#8662F5` |
| `Negocios` | `editorial-arch` | Bloques de proyecto, brújula estratégica, libreta contable y gráfico modular | Estudio editorial limpio en `#101426` y `#20263D` con acento `#8662F5` |
| `Sociales y comunicación` | `editorial-arch` | Micrófono de estudio, libro abierto en capas, tarjetas de historia y balanza | Espacio comunitario / cabina cálida en `#101426` y `#20263D` con acento `#8662F5` |
| `Arte y diseño` | `editorial-arch` | Maqueta arquitectónica, paleta de muestras, pluma estilizada y bastidor en capas | Mesa de taller creativo nocturno en `#101426` y `#20263D` con acento `#8662F5` |
| `Servicios` | `editorial-arch` | Brújula, mapa turístico, maleta o utensilios culinarios en papel mate | Escenario cálido de hospitalidad en `#101426` y `#20263D` con acento `#8662F5` |
