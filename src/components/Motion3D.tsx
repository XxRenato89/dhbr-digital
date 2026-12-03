"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * Efectos 3D con Motion (motion.dev). Con "reducir movimiento" quedan quietos y todo se ve.
 */

/**
 * "Reducir movimiento" solo después de montar: en el servidor no se conoce, y si el primer render del
 * navegador difiere del HTML del servidor React lanza un error de hidratación y rehace el árbol.
 */
function useReducedAfterMount(): boolean {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && !!reduce;
}

/** Se endereza en 3D mientras el bloque sube por la pantalla (inclinado hacia atrás al principio). */
export function ScrollTilt3D({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedAfterMount();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.25"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [28, 0]);
  const scale = useTransform(p, [0, 1], [0.86, 1]);
  const y = useTransform(p, [0, 1], [60, 0]);
  return (
    <div ref={ref} className={className} style={{ perspective: 1400 }}>
      <motion.div style={reduce ? undefined : { rotateX, scale, y, transformOrigin: "50% 0%" }}>{children}</motion.div>
    </div>
  );
}

/** Tarjeta que se inclina hacia el cursor con resorte, con un reflejo de luz que la cruza. */
export function Tilt3D({
  children,
  className,
  style,
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  max?: number;
}) {
  const reduce = useReducedAfterMount();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const glareX = useTransform(px, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(py, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX} ${glareY}, oklch(98% 0.03 92 / 0.16), transparent 60%)`;
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 30 });

  if (reduce) {
    return (
      <article className={className} style={style}>
        {children}
      </article>
    );
  }
  return (
    <motion.article
      className={className}
      style={{ ...style, rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        glareOpacity.set(1);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
        glareOpacity.set(0);
      }}
      whileHover={{ y: -8, transition: { type: "spring", stiffness: 260, damping: 20 } }}
    >
      {children}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: glare, opacity: glareOpacity, mixBlendMode: "screen" }}
      />
    </motion.article>
  );
}

/** Cambia el contenido girándolo en 3D como una tarjeta que se da vuelta. */
export function Flip3D({ id, children, className, style }: { id: string | number; children: ReactNode; className?: string; style?: CSSProperties }) {
  const reduce = useReducedAfterMount();
  return (
    <div style={{ perspective: 1200 }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={id}
          className={className}
          style={{ ...style, transformOrigin: "50% 50%" }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -80, scale: 0.92 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, rotateY: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: 80, scale: 0.92 }}
          transition={{ type: "spring", stiffness: 170, damping: 22, mass: 0.8 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
