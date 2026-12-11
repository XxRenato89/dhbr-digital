"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE_CONTACT } from "@/lib/site-config";

export interface TeamMember {
  id: string;
  role: string;
  name: string;
  bio: string;
  initials: string;
  avatar: string;
  objectPosition: string;
  featured?: boolean;
}

const CEO: TeamMember = {
  id: "darwin",
  role: "CEO de DHBR Digital",
  name: "Darwin Arias",
  bio: "34 años de trayectoria en rent a car y gestión empresarial",
  initials: "DA",
  avatar: "/assets/equipo/darwin-arias.jpg",
  objectPosition: "50% 22%",
  featured: true,
};

const DIRECTOR: TeamMember = {
  id: "hans",
  role: "Director General",
  name: "Hans Arias",
  bio: "Profesional en marketing digital",
  initials: "HA",
  avatar: "/assets/equipo/hans-arias.jpg",
  objectPosition: "50% 30%",
};

const IT_LEADS: TeamMember[] = [
  {
    id: "benjamin",
    role: "Jefe de Informática",
    name: "Benjamín Figueroa",
    bio: "Profesional de informática",
    initials: "BF",
    avatar: "/assets/equipo/benjamin-figueroa.jpg",
    objectPosition: "50% 25%",
  },
  {
    id: "renato",
    role: "Jefe de Informática",
    name: "Renato Benavente",
    bio: "Profesional de informática",
    initials: "RB",
    avatar: "/assets/equipo/renato.jpg",
    objectPosition: "50% 28%",
  },
];

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.8a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.88c0 2.09.55 4.14 1.59 5.94L.06 24l6.33-1.66a11.88 11.88 0 0 0 5.66 1.44h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.24-6.16-3.48-8.4" />
    </svg>
  );
}

function MemberAvatar({ member }: { member: TeamMember }) {
  const [imgFailed, setImgFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setImgFailed(true);
    }
  }, []);

  return (
    <div
      className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[2px] shrink-0"
      style={{
        background:
          "linear-gradient(145deg, var(--gold-hi), var(--gold) 50%, var(--gold-deep))",
        boxShadow: "0 0 28px var(--glow-2)",
      }}
    >
      <div
        className="w-full h-full rounded-full overflow-hidden flex items-center justify-center"
        style={{ background: "var(--color-paper-1)" }}
      >
        {!imgFailed ? (
          <img
            ref={imgRef}
            src={member.avatar}
            alt={member.name}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
            style={{ objectPosition: member.objectPosition }}
          />
        ) : (
          <span
            className="text-xl sm:text-2xl font-medium tracking-wide"
            style={{
              fontFamily: "var(--font-serif-display)",
              color: "var(--gold-hi)",
            }}
          >
            {member.initials}
          </span>
        )}
      </div>
    </div>
  );
}

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <article
      className={`relative w-full max-w-[420px] sm:max-w-[360px] rounded-[20px] sm:rounded-[22px] p-4 sm:p-7 flex flex-row sm:flex-col items-center text-left sm:text-center gap-4 rim ${
        member.featured ? "rim-gold" : ""
      }`}
      style={{
        background: member.featured
          ? "linear-gradient(170deg, var(--color-paper-2), var(--color-paper-1))"
          : "var(--color-paper-1)",
        boxShadow: member.featured
          ? "0 20px 60px -20px var(--glow-2), 0 0 0 1px var(--color-rule-strong)"
          : "0 16px 44px -22px var(--color-shadow)",
      }}
    >
      <MemberAvatar member={member} />

      <div className="flex flex-col items-start sm:items-center gap-1 sm:gap-1.5 min-w-0">
        <span
          className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] font-medium"
          style={{
            fontFamily: "var(--font-outlier)",
            color: "var(--color-accent)",
          }}
        >
          {member.role}
        </span>
        <h2
          className="text-xl sm:text-[28px] leading-[1.12]"
          style={{
            fontFamily: "var(--font-serif-display)",
            color: "var(--color-ink)",
          }}
        >
          {member.name}
        </h2>
        <p
          className="text-xs sm:text-sm leading-relaxed sm:max-w-[26ch]"
          style={{ color: "var(--color-ink-2)" }}
        >
          {member.bio}
        </p>
      </div>
    </article>
  );
}

function VerticalConnector({ height = 44 }: { height?: number }) {
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <span
        className="w-2 h-2 rounded-full"
        style={{
          background: "var(--gold)",
          boxShadow: "0 0 12px var(--glow-4)",
        }}
      />
      <div
        className="w-[1.5px]"
        style={{
          height,
          background:
            "linear-gradient(180deg, var(--gold) 0%, var(--gold-mid) 50%, var(--gold) 100%)",
          opacity: 0.75,
        }}
      />
      <span
        className="w-2 h-2 rounded-full"
        style={{
          background: "var(--gold)",
          boxShadow: "0 0 12px var(--glow-4)",
        }}
      />
    </div>
  );
}

export default function EquipoClient() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col" style={{ background: "var(--color-paper)", color: "var(--color-ink)" }}>
      {/* Barra en cápsula flotante */}
      <header
        data-scrolled-target
        className={`sticky top-0 z-40 w-full px-3 sm:px-6 pt-3 sm:pt-4 ${scrolled ? "is-scrolled" : ""}`}
      >
        <div className="topbar max-w-[1320px] mx-auto rounded-2xl h-16 sm:h-[72px] px-3 sm:px-5 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 no-underline shrink-0 min-h-[44px]" aria-label="DHBR Digital, inicio">
            <img src="/assets/dhbr-isotipo.png" alt="" width={533} height={311} className="w-auto" style={{ height: 30 }} />
            <span className="text-sm sm:text-[15px] font-medium whitespace-nowrap" style={{ color: "var(--color-ink)" }}>
              DHBR Digital
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm" aria-label="Navegación principal">
            <Link href="/#beneficios" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Beneficios</Link>
            <Link href="/#rubros" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Rubros</Link>
            <Link href="/#proceso" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Proceso</Link>
            <Link href="/#kits" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Kits</Link>
            <Link href="/#portafolio" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Proyectos</Link>
            <Link href="/equipo" className="no-underline font-medium" style={{ color: "var(--color-accent)" }} aria-current="page">Equipo</Link>
            <Link href="/#preguntas" className="no-underline transition-opacity hover:opacity-100 opacity-80" style={{ color: "var(--color-ink-2)" }}>Preguntas</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/#kits"
              className="btn-outline hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 rounded-full text-sm font-medium whitespace-nowrap no-underline"
            >
              Cotizar ahora
            </Link>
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
              ["/#beneficios", "Beneficios"],
              ["/#rubros", "Rubros"],
              ["/#proceso", "Proceso"],
              ["/#kits", "Kits de Presencia"],
              ["/#portafolio", "Proyectos"],
              ["/equipo", "Equipo"],
              ["/#preguntas", "Preguntas"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-4 flex items-center rounded-2xl text-[15px] no-underline"
                style={{ color: href === "/equipo" ? "var(--color-accent)" : "var(--color-ink)" }}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Encabezado */}
        <section className="relative pt-8 sm:pt-20 pb-8 sm:pb-14 px-4 sm:px-8">
          <div className="max-w-[1120px] mx-auto flex flex-col items-center text-center gap-3 sm:gap-4">
            <span
              className="text-xs uppercase tracking-[0.22em]"
              style={{ fontFamily: "var(--font-outlier)", color: "var(--color-accent)" }}
            >
              Organigrama
            </span>
            <h1 className="text-[36px] sm:text-6xl leading-[1.02]" style={{ color: "var(--color-ink)" }}>
              Nuestro{" "}
              <em
                className="italic font-normal"
                style={{ fontFamily: "var(--font-serif-display)", color: "var(--gold-hi)" }}
              >
                equipo
              </em>
            </h1>
            <p className="text-sm sm:text-lg max-w-xl leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
              Las personas detrás de DHBR Digital: dirección estratégica, marketing digital y desarrollo tecnológico para tu negocio.
            </p>
          </div>
        </section>

        {/* Organigrama jerárquico */}
        <section className="relative pb-20 sm:pb-32 px-4 sm:px-8" aria-label="Organigrama de DHBR Digital">
          <div className="max-w-[960px] mx-auto flex flex-col items-center">
            {/* Nivel 1: CEO */}
            <MemberCard member={CEO} />

            {/* Conector CEO -> Director General */}
            <div className="hidden sm:block">
              <VerticalConnector height={40} />
            </div>
            <div className="sm:hidden">
              <VerticalConnector height={24} />
            </div>

            {/* Nivel 2: Director General */}
            <MemberCard member={DIRECTOR} />

            {/* Conector Director General -> Jefes de Informática (desktop: bifurcación en T) */}
            <div className="hidden md:flex flex-col items-center w-full max-w-[540px]" aria-hidden="true">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: "var(--gold)", boxShadow: "0 0 12px var(--glow-4)" }}
              />
              <div
                className="w-[1.5px] h-7"
                style={{ background: "linear-gradient(180deg, var(--gold), var(--gold-mid))", opacity: 0.75 }}
              />
              <div
                className="w-full h-[1.5px]"
                style={{ background: "linear-gradient(90deg, var(--gold-mid), var(--gold), var(--gold-mid))", opacity: 0.75 }}
              />
              <div className="w-full flex justify-between">
                <div className="flex flex-col items-center">
                  <div className="w-[1.5px] h-7" style={{ background: "var(--gold)", opacity: 0.75 }} />
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: "var(--gold)", boxShadow: "0 0 12px var(--glow-4)" }}
                  />
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-[1.5px] h-7" style={{ background: "var(--gold)", opacity: 0.75 }} />
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: "var(--gold)", boxShadow: "0 0 12px var(--glow-4)" }}
                  />
                </div>
              </div>
            </div>

            {/* Conector móvil */}
            <div className="md:hidden">
              <VerticalConnector height={24} />
            </div>

            {/* Nivel 3: Jefes de Informática */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6 md:gap-10 justify-items-center">
              {IT_LEADS.map((lead) => (
                <MemberCard key={lead.id} member={lead} />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer compacto */}
      <footer className="border-t py-10 px-4 sm:px-8" style={{ background: "var(--color-band)", borderColor: "var(--color-rule)" }}>
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm" style={{ color: "var(--color-ink-2)" }}>
          <div className="flex items-center gap-3">
            <img src="/assets/dhbr-isotipo.png" alt="DHBR Digital" width={533} height={311} className="w-auto" style={{ height: 24 }} />
            <span>DHBR Digital, Chile</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/" className="foot-link no-underline">Inicio</Link>
            <Link href="/#kits" className="foot-link no-underline">Kits</Link>
            <a
              href={`https://wa.me/${SITE_CONTACT.waPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="foot-link inline-flex items-center gap-2 no-underline"
            >
              <WhatsAppIcon size={15} />
              WhatsApp
            </a>
          </div>
        </div>
      </footer>

      {/* Botón flotante de WhatsApp */}
      <a
        href={`https://wa.me/${SITE_CONTACT.waPhone}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        className="fixed bottom-4 right-4 z-40 w-13 h-13 rounded-full btn-gold flex items-center justify-center shadow-lg transition-transform hover:scale-105"
      >
        <WhatsAppIcon size={24} />
      </a>
    </div>
  );
}
