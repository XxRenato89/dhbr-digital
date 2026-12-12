"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { useScrollMotion } from "./useScrollMotion";
import { ScrollTilt3D, Tilt3D } from "./Motion3D";
import { useSearchParams } from "next/navigation";
import { KITS, SHOW_PORTFOLIO, SITE_CONTACT, cleanRef, formatCLP } from "@/lib/site-config";


// Ejemplos por rubro (no son clientes): qué le armamos a cada tipo de negocio. Créditos en public/assets/rubros/creditos.md.
const RUBRO_CARDS = [
  { file: "cafeteria", name: "Cafetería", what: "Carta en Google Maps y pedidos por WhatsApp" },
  { file: "barberia", name: "Barbería", what: "Reservas por WhatsApp y tus cortes en Instagram" },
  { file: "ferreteria", name: "Ferretería", what: "Catálogo y horario siempre al día" },
  { file: "restaurante", name: "Restaurante", what: "Carta digital, ubicación y reseñas en Google" },
  { file: "tienda", name: "Tienda", what: "Tienda online con Webpay y despacho" },
  { file: "panaderia", name: "Panadería", what: "Horarios, pan del día y pedidos por WhatsApp" },
];

// Grilla asimétrica de ref-04: grande a la izquierda, dos apiladas al centro y una alta a la derecha.
const GALLERY = [
  { file: "barberia", place: "col-span-2 md:col-span-1 md:col-start-1 md:row-start-1 md:row-span-2" },
  { file: "panaderia", place: "md:col-start-2 md:row-start-1" },
  { file: "restaurante", place: "md:col-start-2 md:row-start-2" },
  { file: "tienda", place: "md:col-start-3 md:row-start-1 md:row-span-2" },
];

// Barra de datos (ref-04): hechos reales del servicio, nunca cifras inventadas.
const FACTS = [
  { value: "Pago único", label: "Sin mensualidades obligatorias", icon: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
  { value: "100 % tuyo", label: "Cuentas y accesos a tu nombre", icon: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z" },
  { value: "Todo Chile", label: "Atención remota", icon: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" },
  { value: "Un solo chat", label: "Cada canal lleva a tu WhatsApp", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
];

const SERVICES = [
  { title: "Web profesional", text: "Rápida, segura y pensada para el celular.", icon: "M3 5h18v12H3zM8 21h8M12 17v4" },
  { title: "Google Maps", text: "Ficha con dirección, horario y cómo llegar.", icon: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" },
  { title: "Redes sociales", text: "Instagram, Facebook y TikTok ordenados.", icon: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01" },
  { title: "WhatsApp Business", text: "Catálogo, bienvenida y respuestas rápidas.", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5" },
  { title: "Todo a tu nombre", text: "Te entregamos cada cuenta y acceso.", icon: "M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3zM9 12l2 2 4-4" },
];

const PROCESS = [
  { title: "Inicio", text: "Rubro, objetivo y fotos de tu negocio." },
  { title: "Diseño", text: "Elegimos estilo, colores y textos contigo." },
  { title: "Desarrollo", text: "Armamos web, redes y ficha en Google." },
  { title: "Revisión", text: "Pruebas todo en tu celular y ajustamos." },
  { title: "Entrega", text: "Te pasamos cada cuenta y acceso." },
];


const FAQS = [
  {
    q: "¿El pago es único?",
    a: "Sí. Pagas una vez por la implementación de tu servicio, sin mensualidades obligatorias.",
  },
  {
    q: "¿Las cuentas quedan a mi nombre?",
    a: "Sí. Te entregamos los accesos de tu web, Google Maps, redes y plantillas.",
  },
  {
    q: "¿Qué diferencia hay entre Tienda Física y Tienda Digital?",
    a: "Tienda Física muestra tu catálogo online y deriva los pedidos a tu WhatsApp y local. Tienda Digital incluye carrito, pagos con Webpay, Mercado Pago o Flow y gestión de envíos.",
  },
  {
    q: "¿Puedo partir con el Básico?",
    a: "Sí. Partes con redes y Google Maps y sumas la web o la tienda después.",
  },
];

const REAL_PROJECTS: {
  name: string;
  category: string;
  description: string;
  url: string;
  domain: string;
  logo: string;
  logoBg: string;
  wordmark?: { text: string; serif?: boolean };
}[] = [
  {
    name: "ArriendaTuDepaYa",
    category: "Inmobiliaria · Renta y gestión",
    description: "Plataforma digital de arriendo y administración de departamentos en Chile con flujo ágil para dueños y arrendatarios.",
    url: "https://arriendatudepaya.cl",
    domain: "arriendatudepaya.cl",
    logo: "/assets/proyectos/arriendatudepaya-icon.webp",
    logoBg: "#F8F5F0",
    wordmark: { text: "ArriendaTuDepaYa", serif: true },
  },
  {
    name: "ArriendoMiAutoYa",
    category: "Movilidad · Plataforma P2P",
    description: "Plataforma chilena de arriendo de autos entre particulares con verificación de identidad, garantía y entrega con QR.",
    url: "https://arriendomiautoya.cl",
    domain: "arriendomiautoya.cl",
    logo: "/assets/proyectos/arriendomiautoya-icon.webp",
    logoBg: "#FFFFFF",
    wordmark: { text: "ArriendoMiAutoYa", serif: false },
  },
  {
    name: "Kinetic",
    category: "Salud · Mantención web",
    description: "Sitio clínico en producción en Concepción con optimización de velocidad y mantención continua.",
    url: "https://kinetic.cl",
    domain: "kinetic.cl",
    logo: "/assets/proyectos/kinetic.png",
    logoBg: "oklch(12% 0.007 75)",
  },
  {
    name: "Green Graphic",
    category: "Imprenta · Cotizador IA",
    description: "Asistente de WhatsApp con IA que cotiza con precios reales, envía PDF y permite retomar el chat.",
    url: "https://greengraphic.cl",
    domain: "greengraphic.cl",
    logo: "/assets/proyectos/greengraphic.png",
    logoBg: "oklch(12% 0.007 75)",
  },
  {
    name: "Nutricionista Integral",
    category: "Salud · Agenda y prepago",
    description: "Sitio en producción con reserva de horas, prepago conectado a Encuadrado y área privada de pacientes.",
    url: "https://nutricionistaintegral.cl",
    domain: "nutricionistaintegral.cl",
    logo: "/assets/proyectos/nutricionista.png",
    logoBg: "oklch(96% 0.008 85)",
  },
  {
    name: "K18 Hair Argentina",
    category: "Retail · Tienda online",
    description: "Optimización de rendimiento en producción: peso de portada reducido de 32 MB a 1,8 MB.",
    url: "https://k18hair.com.ar",
    domain: "k18hair.com.ar",
    logo: "/assets/proyectos/k18.webp",
    logoBg: "oklch(96% 0.008 85)",
  },
];

const WhatsAppIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const CheckIcon = ({ strokeWidth = 2 }: { strokeWidth?: number }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5" style={{ color: "var(--color-accent)" }} aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function LandingClient() {
  const searchParams = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeRef, setActiveRef] = useState("");
  const [waToast, setWaToast] = useState<{ kit: string; priceTxt: string; message: string; href: string } | null>(null);
  const [sendingKit, setSendingKit] = useState<string | null>(null);
  const [portfolioIndex, setPortfolioIndex] = useState(0);
  const [portfolioPaused, setPortfolioPaused] = useState(false);
  const portfolioTrackRef = useRef<HTMLDivElement | null>(null);
  useScrollMotion();

  const scrollToProject = (nextIndex: number) => {
    const track = portfolioTrackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    let wrapped = (nextIndex + REAL_PROJECTS.length) % REAL_PROJECTS.length;
    const card = track.children[wrapped] as HTMLElement | undefined;
    if (!card) return;
    if (nextIndex > portfolioIndex && track.scrollLeft >= maxScroll - 8) {
      wrapped = 0;
    }
    setPortfolioIndex(wrapped);
    const targetCard = track.children[wrapped] as HTMLElement | undefined;
    if (targetCard) {
      track.scrollTo({ left: Math.min(targetCard.offsetLeft, maxScroll), behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (portfolioPaused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const track = portfolioTrackRef.current;
      if (!track) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      setPortfolioIndex((prev) => {
        const atEnd = track.scrollLeft >= maxScroll - 8;
        const next = atEnd ? 0 : (prev + 1) % REAL_PROJECTS.length;
        const card = track.children[next] as HTMLElement | undefined;
        if (card) {
          track.scrollTo({ left: Math.min(card.offsetLeft, maxScroll), behavior: "smooth" });
        }
        return next;
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [portfolioPaused]);

  useEffect(() => {
    const paramRef = cleanRef(searchParams.get("ref"));
    if (paramRef) {
      try {
        localStorage.setItem("dhbr_ref", paramRef);
      } catch {}
      setActiveRef(paramRef);
      return;
    }
    try {
      const saved = cleanRef(localStorage.getItem("dhbr_ref"));
      if (saved) setActiveRef(saved);
    } catch {}
  }, [searchParams]);


  const handleClearRef = () => {
    setActiveRef("");
    try {
      localStorage.removeItem("dhbr_ref");
    } catch {}
  };

  const handleSelectKit = async (kit: string, price: number) => {
    const priceTxt = price > 0 ? ` (${formatCLP(price)})` : "";
    const refTxt = activeRef ? ` Código de vendedor: ${activeRef}.` : "";
    const message = `Hola DHBR Digital, me interesa el ${kit}${priceTxt}.${refTxt}`;
    const href = `https://wa.me/${SITE_CONTACT.waPhone}?text=${encodeURIComponent(message)}`;

    setSendingKit(kit);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kit, ref: activeRef }),
      });
    } catch {
      // No bloqueamos el envío a WhatsApp si falla el registro
    } finally {
      setSendingKit(null);
    }

    setWaToast({ kit, priceTxt, message, href });
  };

  const socialItems = useMemo(() => {
    const items = [
      { label: "Linktree de DHBR Digital", href: SITE_CONTACT.linktree, external: true, icon: "linktree" },
      { label: "WhatsApp de DHBR Digital", href: `https://wa.me/${SITE_CONTACT.waPhone}`, external: true, icon: "wa" },
      { label: "Correo de DHBR Digital", href: `mailto:${SITE_CONTACT.email}`, external: false, icon: "mail" },
    ];
    if (SITE_CONTACT.instagram) items.unshift({ label: "Instagram de DHBR Digital", href: SITE_CONTACT.instagram, external: true, icon: "ig" });
    if (SITE_CONTACT.facebook) items.unshift({ label: "Facebook de DHBR Digital", href: SITE_CONTACT.facebook, external: true, icon: "fb" });
    if (SITE_CONTACT.tiktok) items.unshift({ label: "TikTok de DHBR Digital", href: SITE_CONTACT.tiktok, external: true, icon: "tt" });
    return items;
  }, []);

  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <symbol id="laurel" viewBox="0 0 30 54">
          <path d="M24 52C12 44 6 30 11 4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="19" cy="45" rx="2.4" ry="5.2" transform="rotate(-52 19 45)" fill="currentColor" />
          <ellipse cx="13.5" cy="37" rx="2.4" ry="5.2" transform="rotate(-38 13.5 37)" fill="currentColor" />
          <ellipse cx="10.5" cy="28" rx="2.3" ry="5" transform="rotate(-20 10.5 28)" fill="currentColor" />
          <ellipse cx="9.5" cy="19" rx="2.2" ry="4.8" transform="rotate(-6 9.5 19)" fill="currentColor" />
          <ellipse cx="10.5" cy="10" rx="2" ry="4.4" transform="rotate(12 10.5 10)" fill="currentColor" />
          <ellipse cx="17" cy="40" rx="1.9" ry="4" transform="rotate(30 17 40)" fill="currentColor" opacity="0.7" />
          <ellipse cx="14.5" cy="31" rx="1.8" ry="3.8" transform="rotate(40 14.5 31)" fill="currentColor" opacity="0.7" />
          <ellipse cx="13.5" cy="22" rx="1.7" ry="3.6" transform="rotate(48 13.5 22)" fill="currentColor" opacity="0.7" />
        </symbol>
      </svg>

      <div className="scroll-progress" aria-hidden="true" />

      {/* Barra en cápsula flotante */}
      <header data-scrolled-target className="sticky top-0 z-40 w-full px-3 sm:px-6 pt-3 sm:pt-4">
        <div className="topbar max-w-[1320px] mx-auto rounded-2xl h-16 sm:h-[72px] px-3 sm:px-5 flex items-center justify-between gap-3">
          <a href="#inicio" className="flex items-center gap-2.5 no-underline shrink-0 min-h-[44px]" aria-label="DHBR Digital, inicio">
            <img src="/assets/dhbr-isotipo.png" alt="" width={533} height={311} className="w-auto" style={{ height: 30 }} />
            <span className="text-sm sm:text-[15px] font-medium whitespace-nowrap" style={{ color: "var(--color-ink)" }}>
              DHBR Digital
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm" aria-label="Navegación principal">
            <a href="#beneficios" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Beneficios</a>
            <a href="#rubros" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Rubros</a>
            <a href="#proceso" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Proceso</a>
            <a href="#servicios" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Servicios</a>
            {SHOW_PORTFOLIO && <a href="#portafolio" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Proyectos</a>}
            <a href="/equipo" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Equipo</a>
            <a href="#preguntas" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Preguntas</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectKit("Consulta general", 0)}
              className="btn-outline hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 rounded-full text-sm font-medium whitespace-nowrap cursor-pointer"
            >
              Cotizar ahora
            </button>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden w-11 h-11 rounded-full flex items-center justify-center rim cursor-pointer"
              style={{ background: "var(--color-paper-2)", color: "var(--color-ink)" }}
            >
              {menuOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="md:hidden nav-capsule rim max-w-5xl mx-auto mt-2 rounded-3xl p-2 flex flex-col">
            {[
              ["#beneficios", "Beneficios"],
              ["#rubros", "Rubros"],
              ["#proceso", "Proceso"],
              ["#servicios", "Servicios de Presencia"],
              ...(SHOW_PORTFOLIO ? [["#portafolio", "Proyectos"]] : []),
              ["/equipo", "Equipo"],
              ["#preguntas", "Preguntas"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-4 flex items-center rounded-2xl text-[15px] no-underline"
                style={{ color: "var(--color-ink)" }}
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main>
        {/* Hero (estructura ref-04): texto a la izquierda, panel en 3D a la derecha */}
        <section id="inicio" className="relative w-full -mt-20 pt-36 sm:pt-44 pb-32 overflow-hidden">
          <div className="hero-light" aria-hidden="true">
            <div className="hero-grid" />
            <div className="hero-bloom" />
            <div className="hero-cone" />
            <div className="hero-stars" />
            <div className="absolute top-[8%] right-[14%] w-0 h-0">
              <span className="streak" />
              <span className="streak" />
              <span className="streak" />
            </div>
          </div>
          <div className="scroll-cue hidden xl:flex" aria-hidden="true"><span /><span /><span /></div>

          <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-14 lg:gap-10 items-center">
            <div className="flex flex-col items-start">
              <p data-reveal="fade" className="eyebrow">Servicios de Presencia Digital para negocios en Chile</p>
              <h1
                data-reveal
                className="pt-5 text-[54px] leading-[0.96] sm:text-7xl lg:text-[88px] lg:leading-[0.93]"
                style={{ color: "var(--color-ink)", "--d": "90ms" } as React.CSSProperties}
              >
                <span className="line"><span className="line-inner">Tu negocio en</span></span>
                <span className="line"><span className="line-inner line-2">el mundo</span></span>
                <span className="line"><span className="line-inner line-3">digital.</span></span>
              </h1>
              <p data-reveal className="pt-6 text-base sm:text-lg leading-relaxed max-w-md" style={{ color: "var(--color-ink-2)", "--d": "200ms" } as React.CSSProperties}>
                Sitio web, redes sociales, Google Maps y WhatsApp integrados en un solo sistema para que te encuentren y te contacten más clientes.
              </p>
              <div data-reveal className="pt-9 flex flex-wrap items-center gap-5" style={{ "--d": "300ms" } as React.CSSProperties}>
                <a href="#servicios" data-magnetic className="btn-gold group inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-full text-[15px] font-medium no-underline">
                  Ver Servicios y Planes
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </a>
                <button type="button" onClick={() => handleSelectKit("Consulta general", 0)} className="play-link inline-flex items-center gap-3 min-h-[52px] text-[15px] font-medium cursor-pointer" style={{ color: "var(--color-ink)" }}>
                  <span className="play-ring w-12 h-12 rounded-full flex items-center justify-center" aria-hidden="true">
                    <WhatsAppIcon size={18} />
                  </span>
                  Cotizar por WhatsApp
                </button>
              </div>
            </div>

            <div data-reveal="fade" className="relative" style={{ "--d": "380ms" } as React.CSSProperties}>
              <ScrollTilt3D>
                <div className="pillar" aria-hidden="true" />
                <figure className="hero-photo rim rim-top relative m-0 overflow-hidden aspect-[4/5] sm:aspect-[5/5] lg:aspect-[4/5] max-h-[640px] w-full">
                  <img src="/assets/rubros/cafeteria.jpg" alt="Interior de una cafetería con ampolletas cálidas" className="absolute inset-0 w-full h-full object-cover" fetchPriority="high" />
                  <span className="hero-photo-scrim absolute inset-0" aria-hidden="true" />
                </figure>
                {/* Avisos flotantes: lo que DHBR deja funcionando (ilustrativo, sin cifras) */}
                <div className="float-chip float-a absolute -left-4 sm:-left-10 top-[12%] flex items-center gap-3 pl-3 pr-4 py-3 rounded-2xl" aria-hidden="true">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center hub shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                  </span>
                  <span>
                    <span className="block text-[13px] font-medium" style={{ color: "var(--color-ink)" }}>Ficha en Google Maps</span>
                    <span className="block text-[12px]" style={{ color: "var(--color-muted)" }}>Dirección, horario y cómo llegar</span>
                  </span>
                </div>
                <div className="float-chip float-b absolute -right-3 sm:-right-8 bottom-[14%] flex items-center gap-3 pl-3 pr-4 py-3 rounded-2xl max-w-[280px]" aria-hidden="true">
                  <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "oklch(62% 0.15 150)", color: "oklch(98% 0.01 150)" }}>
                    <WhatsAppIcon size={18} />
                  </span>
                  <span>
                    <span className="block text-[13px] font-medium" style={{ color: "var(--color-ink)" }}>Mensaje nuevo</span>
                    <span className="block text-[12px]" style={{ color: "var(--color-ink-2)" }}>Hola, ¿tienen mesa para hoy?</span>
                  </span>
                </div>
              </ScrollTilt3D>
            </div>
          </div>
        </section>

        {/* Barra de datos flotante (ref-04), con datos reales en vez de cifras */}
        <div className="relative z-20 -mt-20 px-4 sm:px-8">
          <ul data-reveal className="facts max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <li key={f.value} className="facts-item flex items-center gap-4 px-5 sm:px-7 py-6" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                <span className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center rim rim-gold" style={{ color: "var(--color-accent)" }} aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={f.icon} /></svg>
                </span>
                <span className="min-w-0">
                  <span className="block font-[family-name:var(--font-serif-display)] text-[30px] sm:text-[34px] leading-none" style={{ color: "var(--color-ink)" }}>{f.value}</span>
                  <span className="block pt-1 text-[13px]" style={{ color: "var(--color-ink-2)" }}>{f.label}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Rubros (sección crema, grilla de fotos asimétrica de ref-04) */}
        <section id="rubros" className="band-cream w-full -mt-14 pt-[calc(var(--section-gap)+56px)] pb-[var(--section-gap)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div data-reveal className="lg:col-span-3 flex flex-col items-start gap-5">
              <p className="eyebrow">Para tu rubro</p>
              <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[60px]" style={{ color: "var(--color-ink)" }}>
                <span className="line"><span className="line-inner">Hecho para</span></span><span className="line"><span className="line-inner line-2">tu negocio</span></span>
              </h2>
              <p className="text-[15px] leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
                Cafeterías, barberías, tiendas, ferreterías y más: armamos tu servicio según cómo te buscan tus clientes.
              </p>
              <a href="#servicios" className="btn-outline inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full text-[14px] font-medium no-underline">
                Ver los Servicios
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7" /><path d="M7 7h10v10" /></svg>
              </a>
            </div>
            <div className="lg:col-span-9 grid grid-cols-2 md:grid-cols-3 md:grid-rows-2 gap-3 sm:gap-4 md:h-[560px]">
              {GALLERY.map(({ file, place }, i) => {
                const r = RUBRO_CARDS.find((c) => c.file === file)!;
                return (
                <article
                  key={r.file}
                  data-reveal="tilt"
                  className={`rubro rim relative overflow-hidden min-h-[240px] ${place}`}
                  style={{ borderRadius: "18px", "--d": `${i * 90}ms` } as React.CSSProperties}
                >
                  <img src={`/assets/rubros/${r.file}.jpg`} alt="" loading="lazy" className="rubro-img absolute inset-0 w-full h-full object-cover" />
                  <span className="rubro-scrim absolute inset-0" aria-hidden="true" />
                  <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="font-[family-name:var(--font-serif-display)] text-[30px] sm:text-[34px] leading-none" style={{ color: "oklch(97% 0.01 85)" }}>{r.name}</h3>
                      <p className="pt-1.5 text-[13px] leading-snug max-w-[24ch]" style={{ color: "oklch(86% 0.012 85)" }}>{r.what}</p>
                    </div>
                    <span className="arrow-ring shrink-0 w-10 h-10 rounded-full flex items-center justify-center" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                    </span>
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Qué incluye (sección oscura con 5 tarjetas de ícono, ref-04) */}
        <section id="beneficios" className="w-full py-[var(--section-gap)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div data-reveal className="lg:col-span-3 flex flex-col items-start gap-5">
              <p className="eyebrow">Qué incluye</p>
              <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[60px]" style={{ color: "var(--color-ink)" }}>
                <span className="line"><span className="line-inner">Todo conectado</span></span><span className="line"><span className="line-inner line-2">a tu WhatsApp</span></span>
              </h2>
              <p className="text-[15px] leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
                Cada canal lleva a un mismo chat, para que ningún cliente se pierda.
              </p>
              <a href="#servicios" className="btn-outline inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full text-[14px] font-medium no-underline">
                Comparar Servicios
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
              </a>
            </div>
            <ul className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
              {SERVICES.map((s, i) => (
                <li
                  key={s.title}
                  data-reveal="tilt"
                  className="service spot rim surface flex flex-col items-center text-center gap-4 px-5 py-8 lg:min-h-[300px]"
                  style={{ borderRadius: "18px", "--d": `${i * 80}ms` } as React.CSSProperties}
                >
                  <span className="service-icon w-14 h-14 rounded-2xl flex items-center justify-center" style={{ color: "var(--color-accent)" }} aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
                  </span>
                  <h3 className="font-[family-name:var(--font-serif-display)] text-[26px] leading-[1.05]" style={{ color: "var(--color-ink)" }}>{s.title}</h3>
                  <p className="text-[14px] leading-relaxed" style={{ color: "var(--color-ink-2)" }}>{s.text}</p>
                  <span className="service-rule mt-auto" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Proceso (sección crema, 5 pasos unidos por una línea, ref-04) */}
        <section id="proceso" className="band-cream w-full py-[var(--section-gap)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div data-reveal className="lg:col-span-3 flex flex-col items-start gap-5">
              <p className="eyebrow">Proceso</p>
              <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[60px]" style={{ color: "var(--color-ink)" }}>
                <span className="line"><span className="line-inner">Así armamos</span></span><span className="line"><span className="line-inner line-2">tu Servicio</span></span>
              </h2>
              <p className="text-[15px] leading-relaxed" style={{ color: "var(--color-ink-2)" }}>Revisas cada avance antes de la entrega.</p>
            </div>
            <ol data-reveal className="steps lg:col-span-9 relative grid grid-cols-1 sm:grid-cols-5 gap-8 sm:gap-4">
              <svg className="steps-line hidden sm:block absolute left-[10%] right-[10%] top-[27px] w-[80%] h-[2px]" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 1 H100" pathLength={1} className="draw" stroke="var(--color-accent)" strokeWidth="2" strokeDasharray="0" fill="none" />
              </svg>
              {PROCESS.map((p, i) => (
                <li key={p.title} className="step relative flex sm:flex-col items-start sm:items-center gap-4 sm:gap-3 sm:text-center" style={{ "--d": `${i * 140}ms` } as React.CSSProperties}>
                  <span className="step-dot shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-[family-name:var(--font-serif-display)] text-[22px]">0{i + 1}</span>
                  <span>
                    <span className="block font-[family-name:var(--font-serif-display)] text-[26px] leading-none" style={{ color: "var(--color-ink)" }}>{p.title}</span>
                    <span className="block pt-2 text-[13.5px] leading-relaxed sm:max-w-[18ch] sm:mx-auto" style={{ color: "var(--color-ink-2)" }}>{p.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Kits (sección oscura) */}
        <section id="servicios" className="w-full py-[var(--section-gap)]">
          <div data-reveal className="max-w-[1320px] mx-auto px-4 sm:px-8 pb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col items-start gap-5">
              <p className="eyebrow">Precios</p>
              <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[72px]" style={{ color: "var(--color-ink)" }}>
                <span className="line"><span className="line-inner">Servicios de Presencia</span></span><span className="line"><span className="line-inner line-2">Digital</span></span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed md:max-w-xs" style={{ color: "var(--color-ink-2)" }}>
              Pago único en pesos chilenos, sin mensualidades obligatorias. Todo queda a tu nombre.
            </p>
          </div>
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-3 xl:grid-cols-[0.95fr_1.15fr_1fr] gap-5 items-stretch xl:items-end">
            {KITS.slice(0, 3).map((kit, idx) => {
              if (kit.featured) {
                return (
                  <div key={kit.name} data-reveal style={{ "--d": `${idx * 100}ms` } as React.CSSProperties} className="h-full">
                  <Tilt3D className="kit-card kit-gold relative h-full p-6 xl:p-8 xl:min-h-[510px] flex flex-col justify-between gap-6" style={{ borderRadius: "var(--radius-card)" }}>
                    <div className="kit-gold-halo" aria-hidden="true" />
                    <span className="spin-rim" aria-hidden="true"><span /></span>
                    <span
                      className="absolute z-[4] -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap rim rim-gold"
                      style={{ background: "var(--color-accent-ink)", color: "var(--gold-hi)", boxShadow: "0 6px 20px -6px var(--glow-4)" }}
                    >
                      Más elegido
                    </span>
                    <div className="relative z-[3] flex items-center gap-3">
                      <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: "var(--on-gold-chip)", color: "var(--color-accent-ink)" }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                      </span>
                      <div>
                        <h3 className="text-lg xl:text-xl font-semibold leading-tight">{kit.name.replace(/^Kit\b/, "Servicio")}</h3>
                        <p className="text-[12px] xl:text-[13px] opacity-80">{kit.tagline}</p>
                      </div>
                    </div>
                    <p className="relative z-[3] text-4xl xl:text-[42px] font-medium tabular-nums">{formatCLP(kit.price)}{kit.priceSuffix ?? ""}</p>
                    <button
                      type="button"
                      disabled={sendingKit === kit.name}
                      onClick={() => handleSelectKit(kit.name, kit.price)}
                      className="relative z-[3] min-h-[48px] rounded-full text-sm font-medium flex items-center justify-center transition-transform hover:-translate-y-px cursor-pointer"
                      style={{ background: "var(--color-accent-ink)", color: "var(--color-ink)", boxShadow: "0 10px 30px -10px var(--color-shadow)" }}
                    >
                      {sendingKit === kit.name ? "Abriendo..." : "Elegir"}
                    </button>
                    <ul className="relative z-[3] pt-5 border-t flex flex-col gap-3 text-[14px] xl:text-[15px] font-medium" style={{ borderColor: "var(--on-gold-rule)" }}>
                      {kit.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </Tilt3D>
                  </div>
                );
              }

              const stepClass =
                idx === 0
                  ? "xl:min-h-[420px] xl:p-5"
                  : idx === 2
                    ? "xl:min-h-[455px] xl:p-5.5"
                    : "xl:min-h-[385px] xl:p-5";

              return (
                <div key={kit.name} data-reveal style={{ "--d": `${idx * 100}ms` } as React.CSSProperties} className="h-full">
                <Tilt3D className={`spot kit-card rim surface h-full p-6 ${stepClass} flex flex-col justify-between gap-5`} style={{ borderRadius: "var(--radius-card)" }}>
                  <div className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
                    <span className="w-10 h-10 rounded-xl flex items-center justify-center rim" style={{ background: "var(--color-paper-3)", color: "var(--color-accent)" }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7l10-5z" /><path d="m2 17 10 5 10-5" /><path d="m2 12 10 5 10-5" /></svg>
                    </span>
                    <div>
                      <h3 className="text-lg font-medium leading-tight" style={{ color: "var(--color-ink)" }}>{kit.name.replace(/^Kit\b/, "Servicio")}</h3>
                      <p className="text-[12px]" style={{ color: "var(--color-muted)" }}>{kit.tagline}</p>
                    </div>
                  </div>
                  <p className="text-3xl xl:text-[32px] font-normal tabular-nums" style={{ color: "var(--color-ink)" }}>{formatCLP(kit.price)}{kit.priceSuffix ?? ""}</p>
                  <button
                    type="button"
                    disabled={sendingKit === kit.name}
                    onClick={() => handleSelectKit(kit.name, kit.price)}
                    className={`btn-ghost rim ${kit.highlightBorder ? "rim-gold" : ""} min-h-[44px] rounded-full text-sm font-medium flex items-center justify-center cursor-pointer`}
                  >
                    {sendingKit === kit.name ? "Abriendo..." : "Elegir"}
                  </button>
                  <ul className="pt-4 border-t flex flex-col gap-2.5 text-[13px] xl:text-[13.5px]" style={{ borderColor: "var(--color-rule)", color: "var(--color-ink-2)" }}>
                    {kit.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <CheckIcon />
                        {f}
                      </li>
                    ))}
                  </ul>
                </Tilt3D>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tiendas: Física vs Digital (sección crema con contraste editorial) */}
        <section id="tiendas" className="band-cream w-full py-[var(--section-gap)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
            <div data-reveal className="pb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="flex flex-col items-start gap-5">
                <p className="eyebrow">Comercio</p>
                <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[64px]" style={{ color: "var(--color-ink)" }}>
                  <span className="line"><span className="line-inner">Tu tienda,</span></span><span className="line"><span className="line-inner line-2">física o digital</span></span>
                </h2>
              </div>
              <p className="text-[15px] leading-relaxed md:max-w-xs" style={{ color: "var(--color-ink-2)" }}>
                Elige según cómo vendes hoy: catálogo para atraer clientes al local o e-commerce completo con pagos online.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {KITS.slice(3).map((kit, idx) => {
                const isDigital = kit.name === "Tienda Digital";
                return (
                  <div key={kit.name} data-reveal style={{ "--d": `${idx * 120}ms` } as React.CSSProperties} className="h-full">
                    <Tilt3D
                      className={`spot kit-card rim ${isDigital ? "rim-gold" : "surface"} h-full p-7 sm:p-9 flex flex-col justify-between gap-7`}
                      style={{
                        borderRadius: "var(--radius-card)",
                        ...(isDigital
                          ? {
                              background: "linear-gradient(165deg, oklch(14% 0.010 75), oklch(8.5% 0.006 75))",
                              color: "oklch(95% 0.010 85)",
                              boxShadow: "0 28px 70px -24px oklch(5% 0.005 75 / 0.55)",
                            }
                          : {}),
                      }}
                    >
                      <div className="flex flex-col gap-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <span
                              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 rim"
                              style={{
                                background: isDigital ? "oklch(20% 0.025 80 / 0.55)" : "var(--color-paper-3)",
                                color: isDigital ? "var(--gold)" : "var(--color-accent)",
                              }}
                            >
                              {isDigital ? (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                                </svg>
                              ) : (
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M3 9l2-4h14l2 4" /><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9" /><path d="M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6" />
                                </svg>
                              )}
                            </span>
                            <div>
                              <h3
                                className="font-[family-name:var(--font-serif-display)] text-[28px] sm:text-[32px] leading-[1.05]"
                                style={{ color: isDigital ? "oklch(96% 0.010 85)" : "var(--color-ink)" }}
                              >
                                {kit.name}
                              </h3>
                              <p
                                className="text-[13px] mt-1"
                                style={{ color: isDigital ? "oklch(75% 0.014 80)" : "var(--color-muted)" }}
                              >
                                {kit.tagline}
                              </p>
                            </div>
                          </div>
                          <span
                            className="px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider shrink-0"
                            style={
                              isDigital
                                ? {
                                    background: "oklch(80% 0.140 82 / 0.16)",
                                    color: "var(--gold-hi)",
                                    border: "1px solid oklch(80% 0.140 82 / 0.35)",
                                  }
                                : {
                                    background: "var(--color-paper-3)",
                                    color: "var(--color-ink-2)",
                                    border: "1px solid var(--color-rule)",
                                  }
                            }
                          >
                            {isDigital ? "E-commerce" : "Catálogo local"}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2">
                          <p
                            className="text-4xl sm:text-[44px] font-normal tabular-nums leading-none"
                            style={{ color: isDigital ? "var(--gold-hi)" : "var(--color-ink)" }}
                          >
                            {formatCLP(kit.price)}{kit.priceSuffix ?? ""}
                          </p>
                          <span
                            className="text-[13px]"
                            style={{ color: isDigital ? "oklch(68% 0.014 80)" : "var(--color-muted)" }}
                          >
                            pago único
                          </span>
                        </div>

                        <ul
                          className="pt-5 border-t grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 text-[14px]"
                          style={{
                            borderColor: isDigital ? "oklch(95% 0.010 85 / 0.12)" : "var(--color-rule)",
                            color: isDigital ? "oklch(84% 0.012 85)" : "var(--color-ink-2)",
                          }}
                        >
                          {kit.features.map((f) => (
                            <li key={f} className="flex items-start gap-2.5">
                              <span style={{ color: isDigital ? "var(--gold)" : "var(--color-accent)" }} className="shrink-0 mt-0.5">
                                <CheckIcon />
                              </span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={sendingKit === kit.name}
                        onClick={() => handleSelectKit(kit.name, kit.price)}
                        className="min-h-[48px] rounded-full text-sm font-medium flex items-center justify-center transition-transform hover:-translate-y-px cursor-pointer"
                        style={
                          isDigital
                            ? {
                                background: "linear-gradient(135deg, var(--gold-hi), var(--gold))",
                                color: "oklch(14% 0.012 70)",
                                boxShadow: "0 12px 32px -12px oklch(80% 0.140 82 / 0.45)",
                              }
                            : {
                                background: "var(--color-ink)",
                                color: "var(--color-paper)",
                              }
                        }
                      >
                        {sendingKit === kit.name ? "Abriendo..." : `Elegir ${kit.name}`}
                      </button>
                    </Tilt3D>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Proyectos reales en producción */}
        {SHOW_PORTFOLIO && (
          <section id="portafolio" className="w-full pb-[var(--section-gap)] pt-8 border-t" style={{ borderColor: "var(--color-rule)" }}>
            <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-16">
              <div data-reveal className="pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="flex flex-col items-start gap-5">
                  <p className="eyebrow">Portafolio</p>
                  <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[64px]" style={{ color: "var(--color-ink)" }}>
                    <span className="line"><span className="line-inner">Proyectos en</span></span><span className="line"><span className="line-inner line-2">producción</span></span>
                  </h2>
                </div>
                <div className="flex flex-col items-start md:items-end gap-4">
                  <p className="text-[15px] leading-relaxed md:max-w-xs" style={{ color: "var(--color-ink-2)" }}>
                    Sitios y sistemas reales publicados y funcionando para marcas y negocios.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollToProject(portfolioIndex - 1)}
                      aria-label="Proyecto anterior"
                      className="h-10 w-10 rounded-full rim surface flex items-center justify-center transition-opacity hover:opacity-80 cursor-pointer"
                      style={{ color: "var(--color-ink)" }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToProject(portfolioIndex + 1)}
                      aria-label="Siguiente proyecto"
                      className="h-10 w-10 rounded-full rim surface flex items-center justify-center transition-opacity hover:opacity-80 cursor-pointer"
                      style={{ color: "var(--color-ink)" }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <div
                ref={portfolioTrackRef}
                data-reveal
                onMouseEnter={() => setPortfolioPaused(true)}
                onMouseLeave={() => setPortfolioPaused(false)}
                onFocus={() => setPortfolioPaused(true)}
                onBlur={() => setPortfolioPaused(false)}
                className="relative flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {REAL_PROJECTS.map((project) => (
                  <a
                    key={project.name}
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ borderRadius: "var(--radius-card)" } as React.CSSProperties}
                    className="spot shot rim surface p-6 flex flex-col justify-between gap-5 no-underline group w-[82%] sm:w-[46%] lg:w-[31%] shrink-0 snap-start"
                  >
                    <div className="flex flex-col gap-4">
                      <div
                        className="h-24 w-full rounded-2xl rim flex items-center justify-center p-4 overflow-hidden"
                        style={{ background: project.logoBg }}
                      >
                        {project.wordmark ? (
                          <div className="flex items-center justify-center gap-3 max-w-full">
                            <img
                              src={project.logo}
                              alt={`Logo de ${project.name}`}
                              loading="lazy"
                              className="h-11 w-11 rounded-xl object-cover shrink-0 shadow-sm"
                            />
                            <span
                              className={project.wordmark.serif
                                ? "font-[family-name:var(--font-serif-display)] font-bold text-[19px] sm:text-[21px] tracking-tight truncate"
                                : "font-bold text-[18px] sm:text-[19px] tracking-tight truncate"}
                              style={{ color: "#14191f" }}
                            >
                              {project.wordmark.text}
                            </span>
                          </div>
                        ) : (
                          <img
                            src={project.logo}
                            alt={`Logo de ${project.name}`}
                            loading="lazy"
                            className="max-h-14 w-auto max-w-[180px] object-contain"
                          />
                        )}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[12px] font-medium" style={{ color: "var(--color-accent)" }}>
                          {project.category}
                        </span>
                        <h3 className="font-[family-name:var(--font-serif-display)] text-[26px] leading-[1.08]" style={{ color: "var(--color-ink)" }}>
                          {project.name}
                        </h3>
                        <p className="text-[13.5px] leading-relaxed pt-1" style={{ color: "var(--color-ink-2)" }}>
                          {project.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t flex items-center justify-between gap-2 text-[13px] font-medium" style={{ borderColor: "var(--color-rule)", color: "var(--color-ink)" }}>
                      <span className="truncate" style={{ color: "var(--color-muted)" }}>{project.domain}</span>
                      <span className="inline-flex items-center gap-1.5 shrink-0" style={{ color: "var(--color-accent)" }}>
                        Visitar
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M7 17 17 7" />
                          <path d="M7 7h10v10" />
                        </svg>
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Preguntas (sección crema) */}
        <section id="preguntas" className="band-cream w-full py-[var(--section-gap)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div data-reveal className="lg:col-span-4 flex flex-col items-start gap-5">
              <p className="eyebrow">Preguntas</p>
              <h2 className="text-[44px] leading-[1] sm:text-6xl lg:text-[60px]" style={{ color: "var(--color-ink)" }}>
                <span className="line"><span className="line-inner">Lo que más</span></span><span className="line"><span className="line-inner line-2">nos preguntan</span></span>
              </h2>
            </div>
            <div className="lg:col-span-8">
          <div className="max-w-3xl mx-auto px-4 sm:px-8 flex flex-col gap-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} data-reveal className="faq-item rim surface rounded-2xl" style={{ "--d": `${idx * 70}ms` } as React.CSSProperties}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="faq-trigger w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-4 text-left text-[15px] font-medium cursor-pointer"
                    style={{ color: "var(--color-ink)" }}
                  >
                    <span>{item.q}</span>
                    <svg className="faq-icon shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ color: "var(--color-accent)" }} aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                  <div className={`grid transition-[grid-template-rows,opacity] duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-[15px] leading-relaxed" style={{ color: "var(--color-ink-2)" }}>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer (ref-04): llamado a la izquierda, contacto al centro, marca a la derecha */}
      <footer id="contacto" className="relative w-full overflow-hidden pt-24 pb-8" style={{ background: "var(--color-band)", color: "var(--color-band-ink)" }}>
        <div className="foot-glow" aria-hidden="true" />
        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16">
            <div data-reveal className="lg:col-span-5 flex flex-col items-start gap-7 lg:border-r lg:pr-12" style={{ borderColor: "var(--color-rule)" }}>
              <h2 className="text-[46px] leading-[1] sm:text-6xl" style={{ color: "var(--color-ink)" }}>
                <span className="line"><span className="line-inner">Partimos cuando</span></span><span className="line"><span className="line-inner line-2">tú quieras</span></span>
              </h2>
              <button
                type="button"
                data-magnetic
                onClick={() => handleSelectKit("Consulta general", 0)}
                className="btn-gold inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-full text-[15px] font-medium cursor-pointer"
              >
                <WhatsAppIcon />
                Cotizar por WhatsApp
              </button>
            </div>

            <div data-reveal="fade" className="lg:col-span-3 flex flex-col gap-4" style={{ "--d": "120ms" } as React.CSSProperties}>
              <p className="text-[15px] font-medium" style={{ color: "var(--color-ink)" }}>Contacto</p>
              <a href={`https://wa.me/${SITE_CONTACT.waPhone}`} target="_blank" rel="noopener noreferrer" className="foot-link inline-flex items-center gap-3 no-underline text-[15px]">
                <WhatsAppIcon size={16} /> {SITE_CONTACT.waDisplay}
              </a>
              <a href={`mailto:${SITE_CONTACT.email}`} className="foot-link inline-flex items-center gap-3 no-underline text-[15px]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                {SITE_CONTACT.email}
              </a>
              <p className="inline-flex items-center gap-3 text-[15px]" style={{ color: "var(--color-ink-2)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                Atención remota en todo Chile
              </p>
              <p className="pt-3 text-[15px] font-medium" style={{ color: "var(--color-ink)" }}>Síguenos</p>
              <div className="flex items-center gap-2.5" role="list" aria-label="Redes sociales">
                {socialItems.map((s) => (
                  <a
                    key={s.label}
                    role="listitem"
                    href={s.href}
                    target={s.external ? "_blank" : undefined}
                    rel={s.external ? "noopener noreferrer" : undefined}
                    aria-label={s.label}
                    className="social rim w-11 h-11 rounded-full flex items-center justify-center no-underline"
                  >
                    {s.icon === "linktree" && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>}
                    {s.icon === "wa" && <WhatsAppIcon size={17} />}
                    {s.icon === "ig" && <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.8a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm5-9.1a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM16.5 2h-9A5.5 5.5 0 0 0 2 7.5v9A5.5 5.5 0 0 0 7.5 22h9a5.5 5.5 0 0 0 5.5-5.5v-9A5.5 5.5 0 0 0 16.5 2Zm3.7 14.5a3.7 3.7 0 0 1-3.7 3.7h-9a3.7 3.7 0 0 1-3.7-3.7v-9a3.7 3.7 0 0 1 3.7-3.7h9a3.7 3.7 0 0 1 3.7 3.7Z" /></svg>}
                    {s.icon === "fb" && <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" /></svg>}
                    {s.icon === "tt" && <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>}
                    {s.icon === "mail" && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>}
                  </a>
                ))}
              </div>
            </div>

            <div data-reveal="fade" className="lg:col-span-4 flex flex-col items-start lg:items-end gap-5 lg:text-right" style={{ "--d": "220ms" } as React.CSSProperties}>
              <img src="/assets/dhbr-logo.png" alt="DHBR Digital" width={705} height={508} className="w-auto" style={{ height: 110 }} />
              <p className="text-[15px] leading-relaxed max-w-xs" style={{ color: "var(--color-ink-2)" }}>
                Servicios de Presencia Digital para negocios en Chile: web, redes, Google Maps y WhatsApp en pago único.
              </p>
            </div>
          </div>

          <div className="relative pt-6 border-t flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px]" style={{ borderColor: "var(--color-rule)", color: "var(--color-muted)" }}>
            <p>DHBR Digital, Chile</p>
            <p>
              Fotos de rubros: Louis Hansel (Unsplash);{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Caleb%27s_Chop_Shop.jpg" target="_blank" rel="noopener noreferrer">Tamanoeconomico</a>,{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Diagonal_view_of_interior_of_restaurant_Oiva_on_an_evening_in_July_2025.jpg" target="_blank" rel="noopener noreferrer">JIP</a> y{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Bartique_-_Interior_shot_of_boutique_sales_floor_and_bar.jpg" target="_blank" rel="noopener noreferrer">Stevehelfrich</a>, CC BY-SA 4.0;{" "}
              y{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Bread_at_a_Massachusetts_bakery.jpg" target="_blank" rel="noopener noreferrer">Kurt Kaiser</a> (CC0), Wikimedia Commons.
            </p>
          </div>
        </div>
      </footer>

      {/* Píldora discreta de referido activo */}
      {activeRef && (
        <div className="fixed bottom-4 left-4 z-40 pl-4 pr-1 min-h-[44px] rounded-full text-[13px] flex items-center gap-2 nav-capsule rim rim-gold" style={{ color: "var(--color-ink)" }}>
          <span className="w-2 h-2 rounded-full" style={{ background: "var(--color-accent)" }} aria-hidden="true" />
          <span>Código de vendedor: <strong style={{ color: "var(--color-accent)" }}>{activeRef}</strong></span>
          <button type="button" onClick={handleClearRef} className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer" aria-label="Quitar código">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}

      {/* Botón flotante de WhatsApp */}
      {!waToast && (
        <a
          href={`https://wa.me/${SITE_CONTACT.waPhone}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp"
          className="fixed bottom-4 right-4 z-40 w-13 h-13 rounded-full btn-gold flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <WhatsAppIcon size={24} />
        </a>
      )}

      {/* Aviso de WhatsApp tras registrar solicitud */}
      {waToast && (
        <div role="status" className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100vw-2rem)] p-4 rounded-2xl nav-capsule rim rim-gold flex flex-col gap-3" style={{ color: "var(--color-ink)" }}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-medium" style={{ color: "var(--color-accent)" }}>Listo para enviar por WhatsApp</p>
              <p className="text-[15px] font-semibold">{waToast.kit}{waToast.priceTxt}</p>
            </div>
            <button type="button" onClick={() => setWaToast(null)} className="w-10 h-10 -mr-2 -mt-2 rounded-full flex items-center justify-center cursor-pointer" aria-label="Cerrar aviso">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <p className="text-[13px] p-3 rounded-xl leading-relaxed select-all" style={{ background: "var(--color-paper-3)", color: "var(--color-ink-2)" }}>
            {waToast.message}
          </p>
          <a href={waToast.href} target="_blank" rel="noopener noreferrer" className="btn-gold min-h-[44px] rounded-full text-[14px] font-medium no-underline flex items-center justify-center">
            Abrir WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
