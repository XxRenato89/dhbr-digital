# Caso Forja: rediseño de DHBR Digital a partir de una referencia de Pinterest (2026-11-25)

Resultado en producción: https://dhbr-digital.vercel.app (Next.js 15 + Tailwind 4 + Motion, en Vercel).
Capturas en `capturas/`; la referencia base es `capturas/referencia-04.jpg`.

## 1. Pedido y criterio

- Pedido: "la noto muy simple, busca diseños en Pinterest y saca ideas; necesito una web llamativa". Después: "copia la estructura y diseño de la referencia 04 y aplica detalles del resto"; luego "que el hero no sea un panel, sino una imagen".
- Diagnóstico de la versión simple (capturas a 1440 px cada 900 px de scroll): franjas negras vacías entre secciones, todas las secciones con el mismo patrón "título centrado + tarjetas", tipografía fina y uniforme, casi sin fotografía.
- Se copia la **estructura y el lenguaje visual**, nunca textos, marcas, logos ni imágenes de la referencia.

## 2. Referencias (Corby en Pinterest)

Corby buscó en Pinterest y guardó 8 pines con URL y rasgo concreto en `DHBR Digital/referencias/pinterest/` (`referencias.md`). Rasgos que se repetían y se tomaron:

1. Títulos en serif elegante, con una línea en cursiva dorada (ref-02, ref-05).
2. Fotografía real con luz cálida sobre negro (ref-02, ref-04, ref-05).
3. Ritmo de secciones negras alternadas con secciones crema (ref-04).
4. Barra de datos flotando sobre el borde inferior del hero (ref-04).
5. Grilla de fotos asimétrica: una grande, dos apiladas, una alta (ref-04).
6. Proceso en 5 pasos con círculos numerados unidos por una línea (ref-04).
7. Plan recomendado con brillo y etiqueta "Más elegido" (ref-06).
8. Botón secundario con anillo, tipo "play" (ref-02).

## 3. Estructura final (mapeo ref-04 -> DHBR)

| Ref-04 | DHBR |
|---|---|
| Nav ancha: logo, links al centro, botón con borde | Igual; el botón "Cotizar ahora" abre la cotización por WhatsApp |
| Hero: texto a la izquierda (serif, una palabra dorada) e imagen grande a la derecha | Serif 88 px en 3 líneas ("Tu negocio en / *el mundo* / digital."), foto de cafetería con luz cálida, inclinación 3D al hacer scroll y 2 avisos de vidrio flotando ("Ficha en Google Maps", "Mensaje nuevo") |
| Barra flotante con 4 cifras | 4 datos reales del servicio (Pago único, 100 % tuyo, Todo Chile, Un solo chat). Nunca cifras inventadas como "320+ proyectos" |
| Sección crema con grilla de fotos asimétrica | "Hecho para tu negocio": barbería (grande), panadería y restaurante (apiladas), tienda (alta), cada una con lo que el Kit le arma a ese rubro |
| Sección oscura: intro a la izquierda + 5 tarjetas de servicio | "Todo conectado a tu WhatsApp": web, Google Maps, redes, WhatsApp Business, todo a tu nombre |
| Sección crema: proceso en 5 pasos | Inicio, Diseño, Desarrollo, Revisión, Entrega, con la línea que se dibuja al entrar |
| Sección oscura de artículos | Kits de precios (el Intermedio dorado con borde giratorio, inclinación 3D con resorte) |
| Footer de 3 columnas: llamado, contacto, marca | "Partimos cuando *tú quieras*" + botón WhatsApp, contacto con íconos, logo grande |

## 4. Técnicas (con dónde está el código en DHBR)

- **Serif editorial**: `Instrument_Serif` con `next/font/google` (pesos 400 normal e itálica) en `src/app/layout.tsx`. En `globals.css`, `h1, h2` usan la serif; `.line-2` va en cursiva con degradado dorado (`background-clip: text`). Tamaños: h1 88 px (54 en teléfono), h2 60 a 72 px. La serif necesita ser más grande que la sans para lucir.
- **Títulos que suben por línea**: cada línea es `.line > .line-inner`; `.line` recorta (`overflow: clip`) y `.line-inner` sube desde `translate3d(0,110%,0) rotate(2deg)`; `.line-2` y `.line-3` agregan 120 y 360 ms.
- **Secciones crema sin duplicar estilos**: `.band-cream` redefine los tokens (`--color-paper`, `--color-ink`, `--color-rule`, `--color-accent`, etc.) dentro de la sección. Todos los componentes leen tokens, así que se vuelven claros solos. El dorado de la cursiva se oscurece en crema para tener contraste.
- **Barra de datos flotante**: `.facts` con fondo de vidrio oscuro, borde interior y `-mt-20` sobre el hero; la sección siguiente usa `-mt-14` y más padding arriba para que la barra quede montada sobre el borde. En teléfono, una columna (en dos no cabe el texto serif).
- **Grilla asimétrica**: posiciones explícitas por foto (`md:col-start-*`, `md:row-start-*`, `md:row-span-2`) en una constante `GALLERY`. Sin posiciones explícitas, la cuarta foto cayó en el hueco equivocado.
- **Hero con foto y avisos**: `figure.hero-photo` con `aspect-[4/5]`, velo inferior y brillo dorado arriba; `.float-chip` con `backdrop-filter`, animación `float-y` de 6 s desfasada entre los dos avisos y sin animación con "reducir movimiento".
- **3D con Motion** (`src/components/Motion3D.tsx`, también en `references/snippets/motion-kit/`): `ScrollTilt3D` para el hero, `Tilt3D` para los kits. Movimiento de scroll y microinteracciones con `useScrollMotion.ts` + bloque de `globals.css` del kit.
- **Pasos del proceso**: el `<ol>` lleva `data-reveal`; cada `.step` entra escalonado con `--d` y la línea es un `<path pathLength=1 class="draw">`.

## 5. Fotografía (lo que funcionó y lo que no)

- Unsplash desde el navegador de Corby: solo bajó 1 foto; Brave bloqueó las descargas seguidas y la terminal da 401. Varias fotos oscuras eran Unsplash+ (de pago, con marca de agua). No sirve para lotes.
- **Wikimedia Commons por su API** sí sirve: `scripts/commons_fotos.py` busca, filtra licencia (CC0, CC BY, CC BY-SA, dominio público) y tamaño, baja miniaturas y guarda los metadatos. Se eligen mirando una hoja de contactos (miniaturas 320x200 en grilla, hecha con sharp).
- Wikimedia solo entrega miniaturas en anchos fijos: 1280 funciona, 1600 da HTTP 400.
- Búsquedas que no dieron resultado útil: "car repair workshop" (salieron aviones y coronas), "shop front at night" (salieron cartas manuscritas). Se cambió el rubro taller por panadería y, para el hero, se reutilizó la foto de cafetería (la mejor del lote, luz cálida).
- Compresión: `sharp(...).jpeg({ quality: 78, mozjpeg: true })` a 1280 px: de 3,6 MB a 100-300 KB. Logos PNG con `png({ palette: true, quality: 95 })`: de 218 KB a 65 KB.
- Créditos obligatorios (CC BY-SA) en el pie, con enlace a cada página; lista en `public/assets/rubros/creditos.md`. Si una foto deja de usarse, se quita su crédito.

## 6. Verificación

- `scripts/fullshot.mjs <url> <carpeta>`: capturas de toda la página cada 900 px a 1440x900, con movimiento emulado.
- `references/snippets/motion-kit/motion_check.mjs`: apariciones ocultas antes/después de bajar, sin JS y con "reducir movimiento"; errores de consola.
- `scripts/buttons_check.mjs <url> <perfil> [numero]`: 38 chequeos: anclas con destino, enlaces externos con `noopener`, los 7 botones de cotizar (abren aviso con `wa.me/<numero>` y mensaje del kit, registran la solicitud), "Ver los 4 Kits" baja a Kits, las 4 preguntas abren y cierran, código de vendedor `?ref=` (píldora, mensaje y quitar) y el menú móvil.
- Navegador: puppeteer-core con Brave (`C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe`) y `userDataDir` propio.

Errores que encontró la verificación y cómo se corrigieron:
1. "Cotizar ahora" solo bajaba a los kits: ahora abre la cotización por WhatsApp. Un botón que dice "cotizar" tiene que cotizar.
2. Error de hidratación de React en navegadores con "reducir movimiento": los componentes 3D rendían distinto en servidor y cliente. Arreglo: `useReducedAfterMount()` (decide después de montar). Regla: nunca ramificar el render por `useReducedMotion()` en el primer render de un componente con SSR.
3. El teléfono mostrado estaba escrito a mano, aparte del enlace: ahora `formatChileanMobile()` lo deriva del mismo número.
4. `.env.local` local tenía un número de prueba (56900000000): los botones en local apuntan ahí; producción usa el real. La prueba recibe el número esperado como argumento.

## 7. Publicación (Vercel)

- CLI ya autenticada: `npx vercel deploy --yes` (vista previa) y `--prod` (producción). Proyecto `dhbr-digital`.
- `.vercelignore` para no subir `.env*`, `.data`, `.designs`, `referencias`, `node_modules`.
- `NEXT_PUBLIC_SITE_URL` en Vercel para que canonical, Open Graph, `robots.txt` y `sitemap.xml` no apunten a localhost.
- Pendiente del titular: base Neon (Storage en Vercel) y `ADMIN_PASSWORD`. Sin base, las solicitudes no se guardan, pero WhatsApp abre igual.
- Aviso dado: el plan Hobby de Vercel no permite uso comercial; el titular eligió seguir así.

## 8. Reglas aprendidas (para learned-rules.md)

- Cuando el usuario dice "muy simple": revisar espacio muerto, monotonía de secciones, tipografía tímida y falta de fotografía antes de agregar efectos.
- Copiar "la estructura y el diseño" de una referencia = composición, ritmo, jerarquía y tratamientos; nunca textos, marcas, imágenes ni cifras.
- Las cifras de la referencia ("320+ proyectos", "98 %") se reemplazan por hechos verificables del servicio.
- Secciones claras dentro de un sitio oscuro: redefinir tokens en un contenedor (`.band-cream`), no duplicar clases.
- Las fotos de rubro se presentan como ejemplos de rubro, nunca como clientes.
- Un hero con imagen convence más que un panel de interfaz cuando el público son dueños de negocios: se ven reflejados.
- Verificar botones con un navegador automático, no solo mirando: en esta pasada aparecieron 3 errores reales.
