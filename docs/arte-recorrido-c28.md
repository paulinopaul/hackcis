# Brief Oficial de Arte y Sistema de Prompts — Worky

> **Estado actual:** La página inmersiva de carrera ya funciona sin estos archivos usando sus ilustraciones SVG (`CloudRack` y `Lab`) y el respaldo de la mascota base (`2dfc0e02a7c4309f.gif` / `.still.webp`) con tinte CSS. Al colocar cada `.webp` en su ruta de destino, la aplicación lo carga automáticamente sin tocar código.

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
