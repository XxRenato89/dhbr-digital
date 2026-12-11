export type KitId =
  | "Kit Básico"
  | "Kit Intermedio"
  | "Kit Full"
  | "Tienda Física"
  | "Tienda Digital";

export interface KitDefinition {
  name: KitId;
  shortName: string;
  tagline: string;
  price: number;
  priceSuffix?: string;
  defaultCommission: number;
  featured?: boolean;
  highlightBorder?: boolean;
  features: string[];
}

export const KITS: KitDefinition[] = [
  {
    name: "Kit Básico",
    shortName: "Básico",
    tagline: "Presencia inicial",
    price: 130000,
    defaultCommission: 15000,
    features: [
      "Instagram y Facebook optimizados",
      "Ficha en Google Maps verificada",
      "Botón directo a WhatsApp Business",
      "3 plantillas editables para tus redes",
    ],
  },
  {
    name: "Kit Intermedio",
    shortName: "Intermedio",
    tagline: "Negocio digital",
    price: 290000,
    defaultCommission: 35000,
    featured: true,
    features: [
      "Sitio web profesional (hasta 4 secciones)",
      "Hasta 3 redes sociales (IG, FB y TikTok)",
      "Google Maps conectado a tu sitio web",
      "Posicionamiento SEO inicial y certificado SSL",
    ],
  },
  {
    name: "Kit Full",
    shortName: "Full",
    tagline: "Presencia total",
    price: 550000,
    defaultCommission: 65000,
    highlightBorder: true,
    features: [
      "Sitio web corporativo (hasta 8 secciones)",
      "Redes sociales completas + catálogo en WhatsApp",
      "Ecosistema completo de enlaces y conversión",
      "Identidad visual base + 6 plantillas editables",
    ],
  },
  {
    name: "Tienda Física",
    shortName: "Tienda Física",
    tagline: "Presencia local con catálogo",
    price: 490000,
    defaultCommission: 55000,
    features: [
      "Catálogo web de productos (sin pasarela de pago)",
      "Google Maps con horarios y ubicación exacta",
      "Pedidos y consultas directos a tu WhatsApp",
      "Optimización para búsquedas locales y reseñas",
    ],
  },
  {
    name: "Tienda Digital",
    shortName: "Tienda Digital",
    tagline: "Venta directa online",
    price: 690000,
    priceSuffix: "+",
    defaultCommission: 85000,
    features: [
      "Carrito de compras y catálogo autoadministrable",
      "Pagos online con Webpay, Mercado Pago o Flow",
      "Panel de gestión de pedidos, stock y envíos",
      "Capacitación de uso y entrega 100% a tu nombre",
    ],
  },
];

export const DEFAULT_COMMISSIONS: Record<string, number> = Object.fromEntries(
  KITS.map((k) => [k.name, k.defaultCommission])
);

export const VALID_KITS = new Set<string>([
  ...KITS.map((k) => k.name),
  "Consulta general",
]);

export function formatCLP(n: number): string {
  return "$" + Number(n || 0).toLocaleString("es-CL");
}

export function cleanRef(val: string | null | undefined): string {
  return String(val || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 20);
}

const WA_PHONE = "56947307960";

/** "56947307960" -> "+56 9 4730 7960": el número mostrado sale del mismo que usa el enlace. */
export function formatChileanMobile(digits: string): string {
  const m = digits.match(/^56(9)(\d{4})(\d{4})$/);
  return m ? `+56 ${m[1]} ${m[2]} ${m[3]}` : `+${digits}`;
}

export const SITE_CONTACT = {
  waPhone: WA_PHONE,
  waDisplay: formatChileanMobile(WA_PHONE),
  email: "dhbrdigital@gmail.com",
  linktree: "https://linktr.ee/DHBRDIGITAL",
  instagram: "",
  facebook: "",
  tiktok: "",
};

// Dominio público estático para Open Graph, sitemap y robots.
export const SITE_URL = "https://dhbr.cl";

// Sección "Proyectos": activa con proyectos reales en producción de DHBR.
export const SHOW_PORTFOLIO = true;
