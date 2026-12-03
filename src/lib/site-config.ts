export type KitId =
  | "Kit Básico"
  | "Kit Intermedio"
  | "Kit Full"
  | "Full + Tienda Online";

export interface KitDefinition {
  name: KitId;
  shortName: string;
  tagline: string;
  price: number;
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
      "Instagram y Facebook configurados",
      "Google Perfil de Empresa (Maps)",
      "Enlace directo a WhatsApp Business",
      "3 plantillas editables base",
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
      "Web profesional (hasta 4 secciones)",
      "Hasta 3 redes (IG, FB y TikTok)",
      "Google Maps y enlaces a la web",
      "SEO inicial básico y SSL",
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
      "Web corporativa (hasta 8 secciones)",
      "Todas las redes + WhatsApp catálogo",
      "Ecosistema de enlaces cruzados",
      "Kit gráfico inicial + 6 plantillas",
    ],
  },
  {
    name: "Full + Tienda Online",
    shortName: "Full + Tienda Online",
    tagline: "Venta directa online",
    price: 800000,
    defaultCommission: 95000,
    features: [
      "Todo lo del Kit Full",
      "Tienda online con carrito de compras",
      "Webpay, Mercado Pago o Flow",
      "Gestión de pedidos y envíos",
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

const WA_PHONE = (process.env.NEXT_PUBLIC_WA_PHONE || "56947307960").replace(/\D/g, "");

/** "56962519933" -> "+56 9 6251 9933": el número mostrado sale del mismo que usa el enlace. */
export function formatChileanMobile(digits: string): string {
  const m = digits.match(/^56(9)(\d{4})(\d{4})$/);
  return m ? `+56 ${m[1]} ${m[2]} ${m[3]}` : `+${digits}`;
}

export const SITE_CONTACT = {
  waPhone: WA_PHONE,
  waDisplay: formatChileanMobile(WA_PHONE),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "dhbrdigital@gmail.com",
  linktree: process.env.NEXT_PUBLIC_LINKTREE_URL || "https://linktr.ee/DHBRDIGITAL",
  instagram: process.env.NEXT_PUBLIC_IG_URL || "",
  facebook: process.env.NEXT_PUBLIC_FB_URL || "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "",
};

// Dominio público (NEXT_PUBLIC_SITE_URL en Vercel). Sin él, los enlaces de Open Graph usan localhost.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

// Sección "Proyectos": activa con proyectos reales en producción de DHBR.
export const SHOW_PORTFOLIO = true;
