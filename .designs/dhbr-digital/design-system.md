# DHBR Digital — Sistema de Diseño (Hallmark v2 · Kiln)

- **Proyecto:** DHBR Digital (Agencia de diseño y desarrollo web)
- **Género:** `atmospheric` · **Material base:** `Kiln` (adaptado a paleta negro obsidiana + dorado metálico + plata de la gráfica de referencia)
- **Anatomía (`draw f5deea`):** `shape: Conversational FAQ` · `hero: Corridor` · `nav: masthead` · `footer: index columns` · `job: hire`

## Paleta extraída de la referencia (`referencias/dhbr-servicios.jpeg`)
- `--color-paper`: `oklch(13% 0.008 260)` (#0A0B0E — fondo obsidiana)
- `--color-paper-2`: `oklch(17.5% 0.010 260)` (#12141A — superficie de tarjetas)
- `--color-paper-3`: `oklch(22% 0.012 260)` (#1C1F27 — contenedores e iconos)
- `--color-ink`: `oklch(95% 0.006 260)` (#F4F4F6 — texto principal marfil/plata)
- `--color-ink-2`: `oklch(82% 0.012 260)` (#B0B5C0 — texto secundario)
- `--color-accent`: `oklch(78% 0.140 80)` (#E5B54F — dorado metálico DHBR)
- `--color-accent-ink`: `oklch(14% 0.010 260)` (#0D0E12 — texto sobre dorado)

## Tipografía
- Display: `Boska` (500, roman, sentence case, `-0.01em`)
- Cuerpo y UI: `Geist` (400, 500, 600)

## v8 (2026-11-24): estilo de casa confirmado
- Fondo negro cálido `oklch(9% 0.006 75)`, tinta pergamino `oklch(95% 0.010 85)`, dorado `oklch(80% 0.140 82)` con escala `--gold-hi / --gold / --gold-mid / --gold-deep` y luces `--glow-1..4`.
- Display en Geist 300 (liviano), dos líneas, segunda línea en dorado sólido (nunca texto con degradado).
- Exenciones asumidas como estilo de la casa (Sloplint las nota): 29 (luz más allá de dos blooms), 44c (panel bajo el botón, como la referencia), 39b (selector 01/02/03 grande), 77 (FAQ centrado), 80 (diagrama de Maps), 81 (capas de luz aria-hidden).
- `base.css` se importa con `layer(base)`; sin eso las utilidades de Tailwind v4 pierden contra `img { height: auto }`, `h1 { font-size }` y `margin: 0`.