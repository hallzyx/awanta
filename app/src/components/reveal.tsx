"use client";

import { useEffect, useRef, useState } from "react";

/** Aparición suave al entrar en pantalla. Sin JS o con movimiento reducido, el contenido se ve igual. */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) return; // ya visible al cargar: no lo escondemos
    setArmed(true);
    // Se muestra al entrar en pantalla o si ya se pasó de largo (scroll rápido, salto de ancla):
    // nunca queda escondido.
    let done = false;
    const check = () => {
      if (done) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9) {
        done = true;
        setVisible(true);
        cleanup();
      }
    };
    const io = new IntersectionObserver(check, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    window.addEventListener("scroll", check, { passive: true });
    const cleanup = () => {
      io.disconnect();
      window.removeEventListener("scroll", check);
    };
    return cleanup;
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`${armed ? "reveal" : ""} ${className}`}
      data-visible={visible}
      style={{ ["--reveal-delay" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
