# Kit de movimiento (probado en DHBR Digital, 2026-11-25)

Animaciones de scroll y microinteracciones sin librerías. Cumple el Piso de Forja: solo se animan `transform`, `opacity` y el trazo de SVG; sin JS todo queda visible; con "reducir movimiento" no se anima nada.

## Archivos

| Archivo | Para qué |
|---|---|
| `motion.css` | Estilos de todos los patrones. Usa `--color-accent`, `--color-paper-2`, `--ease-out`, `--dur-short`, `--dur-long` del tema. |
| `motion.js` | Versión para HTML estático (prototipos `vN.html` de Forja). Va al final del `<body>`. |
| `useScrollMotion.ts` | La misma lógica como hook de React/Next (`"use client"`). Se llama una vez en la página. |
| `motion_check.mjs` | Verificación: capturas a lo largo del scroll, y chequeos con "reducir movimiento" y sin JS. |
| `demo.html` | Ejemplo mínimo con cada patrón. |
| `Motion3D.tsx` | Efectos 3D con la librería Motion (`npm install motion`), solo React/Next: `ScrollTilt3D`, `Tilt3D`, `Flip3D`. |

## Patrones (se activan con atributos)

| Atributo o clase | Efecto | Detalle |
|---|---|---|
| `data-reveal` | Sube 40 px, pasa de borroso a nítido y aparece al entrar en pantalla, una vez | Variantes: `fade`, `left`, `right`, `zoom`, `tilt`. Retraso: `style="--d: 120ms"` (escalonar 80 a 110 ms por ítem). Al terminar recibe `.done`. |
| `.line > .line-inner` en un título | Cada línea sube desde detrás de una máscara | La segunda línea lleva además `.line-2` (120 ms después). El título va dentro de un `[data-reveal]`. |
| `<path pathLength="1" class="draw">` dentro de un `[data-reveal]` | El trazo se dibuja | Para gráficos, medidores y rutas. Un trazo punteado usa `draw-dashed` (aparece con opacidad). |
| `<div class="scroll-progress">` | Barra de progreso de lectura de 2 px | `transform: scaleX(var(--progress))`. |
| `data-scrolled-target` en el `<header>` | Agrega `.is-scrolled` pasados 24 px | La nav se compacta (`scale(0.97)`) y se oscurece. |
| `data-parallax="0.05"` | Se desplaza más lento que el scroll | Solo escritorio con mouse y sin "reducir movimiento". Usar en un solo elemento (el mockup del hero). |
| `data-magnetic` | El botón se acerca hasta 6 px al cursor | Usa la propiedad `translate`, que se suma al `transform` del hover. Solo para la acción principal (1 o 2 por página). |
| `.spot` | Luz que sigue al cursor dentro de la tarjeta | Usa `::after`: no combinar con elementos que ya usan `::after`. |

## Efectos 3D (Motion, `Motion3D.tsx`)

| Componente | Efecto | Dónde usarlo |
|---|---|---|
| `ScrollTilt3D` | Parte inclinado hacia atrás (rotateX 28°, escala 0,86) y se endereza con resorte mientras sube por la pantalla | Una sola pieza grande: el mockup o la captura del hero |
| `Tilt3D` | Tarjeta que se inclina hasta 9° hacia el cursor, con resorte, reflejo de luz y se levanta 8 px | Tarjetas de precios o planes (no más de 4 por fila) |
| `Flip3D` | El contenido gira en Y como una tarjeta que se da vuelta al cambiar `id` | Pasos, pestañas o testimonios que rotan |
| `data-reveal="tilt"` (CSS) | La tarjeta entra abatiéndose desde atrás (rotateX 24°) | Grillas de beneficios o portafolio |

- Motion escribe `transform` en línea: un elemento con `Tilt3D` no puede tener además `data-reveal`. Se envuelve: `<div data-reveal><Tilt3D>…</Tilt3D></div>`.
- Para el levantamiento al pasar el mouse usar la propiedad `translate` (o `whileHover` de Motion), nunca `transform`, porque `.is-in` del reveal la pisa.
- Con "reducir movimiento" los tres componentes quedan quietos y el reveal solo desvanece.
- Nunca ramificar el primer render por `useReducedMotion()` en un componente con SSR (Next): da error de hidratación. `Motion3D.tsx` usa `useReducedAfterMount()`, que decide después de montar.

## Reglas aprendidas

1. Los estados ocultos van solo bajo `html.js` (la clase la pone el script). Así, sin JS o si el script falla, se ve todo.
2. Un solo listener de scroll con `requestAnimationFrame` y `passive: true`; la aparición usa `IntersectionObserver` (nunca calcular posiciones en cada scroll).
3. Escalonar por orden en pantalla, de 80 a 110 ms por ítem; nunca más de 4 o 5 ítems seguidos (el último no debe esperar más de 0,5 s).
4. En táctil no hay magnético, luz de cursor ni parallax: `matchMedia("(pointer: fine)")`.
5. **Windows con los efectos de animación apagados hace que el navegador informe `prefers-reduced-motion: reduce`.** En este equipo pasa: la página se ve completa y sin animar, que es lo correcto. Para revisar el movimiento hay que emularlo (`page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }])`). No concluir que "no anima" sin revisar esto.
6. Verificar el movimiento no es una sola captura: hay que capturar a los 250 ms de llegar a una sección (a mitad de la entrada) y a los 1,5 s (estado final), y contar los `[data-reveal]` con `opacity: 0` antes de bajar, después de bajar, sin JS y con "reducir movimiento" (después de bajar y sin JS deben ser 0; con "reducir movimiento" los de más abajo parten ocultos y aparecen con desvanecido al llegar).
7. Para probar un botón redondeado con el mouse, apuntar adentro de la forma (no a la esquina de su caja).
8. En puppeteer, para recortar un elemento usar `elemento.screenshot()`; `boundingBox()` es relativo a la ventana y no sirve como `clip` de página.
