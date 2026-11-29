"use client";

import { useEffect } from "react";

/**
 * One-shot entrances for `data-reveal` elements that are still below the fold.
 * Without JS, with reduced motion, or without IntersectionObserver, everything is shown
 * in its final state. Transform and opacity only (see .m-reveal-armed in mano.css).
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
    // If an anchor or a fast scroll jumps past an element, it does not stay hidden.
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
