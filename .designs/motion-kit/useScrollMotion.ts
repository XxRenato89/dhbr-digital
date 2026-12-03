"use client";

import { useEffect } from "react";

/**
 * Capa de movimiento de la página (sin librerías). Se activa con atributos en el HTML:
 *  - data-reveal ("" | "fade" | "left" | "right" | "zoom"): aparece al entrar en pantalla, una sola vez.
 *    El retraso escalonado va en la variable CSS --d (por ejemplo style={{ "--d": "120ms" }}).
 *  - .draw en un <path pathLength={1}>: el trazo se dibuja cuando su contenedor [data-reveal] entra.
 *  - data-parallax="0.06": se desplaza más lento que el scroll (solo escritorio y sin "reducir movimiento").
 *  - data-magnetic: el botón se acerca unos px al cursor.
 *  - .spot: luz que sigue al cursor dentro de la tarjeta (--mx / --my).
 *  - Efectos 3D (inclinación de tarjetas, giro de etapas, panel del hero): Motion3D.tsx.
 *  - .line > .line-inner en títulos: cada línea sube desde detrás de una máscara.
 *  - [data-scrolled-target]: recibe .is-scrolled pasados 24 px de scroll; --progress (0 a 1) va en <html>.
 * Sin JS todo queda visible: los estados ocultos solo existen bajo html.js (ver globals.css).
 */
export function useScrollMotion() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    // 1. Aparición al entrar en pantalla.
    const revealed = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    let io: IntersectionObserver | null = null;
    // Terminada la entrada se marca .done: los efectos de hover dejan de heredar el retraso escalonado.
    const onEnd = (ev: TransitionEvent) => {
      const el = ev.target as HTMLElement;
      if (ev.propertyName === "opacity" && el.matches("[data-reveal].is-in")) el.classList.add("done");
    };
    document.addEventListener("transitionend", onEnd);
    // Con "reducir movimiento" también se observa: el CSS deja solo un desvanecido, sin desplazamiento.
    if (!("IntersectionObserver" in window)) {
      revealed.forEach((el) => el.classList.add("is-in"));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            e.target.classList.add("is-in");
            io?.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
      );
      revealed.forEach((el) => io!.observe(el));
    }

    // 2. Scroll: barra de progreso, nav compacta y parallax, en un solo requestAnimationFrame.
    const scrolled = document.querySelectorAll<HTMLElement>("[data-scrolled-target]");
    const parallax = reduce || !finePointer ? [] : Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : "0");
        scrolled.forEach((el) => el.classList.toggle("is-scrolled", y > 24));
        for (const el of parallax) {
          const speed = Number(el.dataset.parallax) || 0.06;
          el.style.setProperty("--py", `${(-y * speed).toFixed(1)}px`);
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // 3. Cursor: luz en tarjetas y botones magnéticos (solo mouse, nunca táctil).
    const onMove = (ev: PointerEvent) => {
      const target = ev.target as Element | null;
      const card = target?.closest<HTMLElement>(".spot");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        card.style.setProperty("--my", `${ev.clientY - r.top}px`);
      }
      const mag = target?.closest<HTMLElement>("[data-magnetic]");
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (ev.clientY - (r.top + r.height / 2)) / (r.height / 2);
        mag.style.setProperty("--tx", `${(dx * 6).toFixed(1)}px`);
        mag.style.setProperty("--ty", `${(dy * 4).toFixed(1)}px`);
      }
    };
    const onLeave = (ev: PointerEvent) => {
      const mag = (ev.target as Element | null)?.closest<HTMLElement>("[data-magnetic]");
      if (mag && !mag.contains(ev.relatedTarget as Node | null)) {
        mag.style.setProperty("--tx", "0px");
        mag.style.setProperty("--ty", "0px");
      }
    };
    if (finePointer && !reduce) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onLeave, { passive: true });
    }

    return () => {
      io?.disconnect();
      document.removeEventListener("transitionend", onEnd);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}
