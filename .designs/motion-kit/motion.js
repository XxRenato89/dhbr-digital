// Capa de movimiento para prototipos HTML de Forja (misma lógica que useScrollMotion.ts).
// Incluir al final del <body>: <script src="motion.js"></script>. Atributos: ver README.md.
(function () {
  function start() {
    const root = document.documentElement;
    root.classList.add("js");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    // 1. Aparición al entrar en pantalla.
    const revealed = Array.from(document.querySelectorAll("[data-reveal]"));
    let io = null;
    if (reduce || !("IntersectionObserver" in window)) {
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
      revealed.forEach((el) => io.observe(el));
    }

    // 2. Scroll: barra de progreso, nav compacta y parallax, en un solo requestAnimationFrame.
    const scrolled = document.querySelectorAll("[data-scrolled-target]");
    const parallax = reduce || !finePointer ? [] : Array.from(document.querySelectorAll("[data-parallax]"));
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
    const onMove = (ev) => {
      const target = ev.target ;
      const card = target?.closest(".spot");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        card.style.setProperty("--my", `${ev.clientY - r.top}px`);
      }
      const mag = target?.closest("[data-magnetic]");
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (ev.clientY - (r.top + r.height / 2)) / (r.height / 2);
        mag.style.setProperty("--tx", `${(dx * 6).toFixed(1)}px`);
        mag.style.setProperty("--ty", `${(dy * 4).toFixed(1)}px`);
      }
    };
    const onLeave = (ev) => {
      const mag = (ev.target)?.closest("[data-magnetic]");
      if (mag && !mag.contains(ev.relatedTarget )) {
        mag.style.setProperty("--tx", "0px");
        mag.style.setProperty("--ty", "0px");
      }
    };
    if (finePointer && !reduce) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onLeave, { passive: true });
    }

    window.__motionCleanup = () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
    }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
