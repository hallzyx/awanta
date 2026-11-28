"use client";

import { useEffect } from "react";

/**
 * Entradas de una sola vez para los elementos con `data-reveal` que aún están bajo el pliegue.
 * Sin JS, con movimiento reducido o sin IntersectionObserver, todo se ve en su estado final.
 * Solo transform y opacity (ver .m-reveal-armed en mano.css).
 */
export function RevealObserver() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    const show = (el: HTMLElement) => {
      el.classList.add("is-in");
      io.unobserve(el);
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && show(e.target as HTMLElement)),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => {
      el.classList.add("m-reveal-armed");
      io.observe(el);
    });
    // Si se salta con un ancla (o scroll rápido) por encima de un elemento, no queda escondido.
    const onScroll = () => {
      els.forEach((el) => {
        if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight) show(el);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}
