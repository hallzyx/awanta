"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type HoldPhase = "idle" | "holding" | "cancelled" | "done";

/** Duración del gesto firma: mantener la palma 1 s (docs/design/propuestas/README.md). */
export const HOLD_MS = 1000;

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    // Algunos navegadores bloquean la vibración sin gesto previo: no es crítico.
  }
}

/**
 * Lógica del gesto «mantener para frenar».
 * - El avance (0–1) se escribe como variable CSS `--p` en `fillRef` en cada frame: sin
 *   re-render por frame; el CSS lo pinta solo con transform.
 * - Vibración suave al empezar y en cada cuarto; fuerte al completar.
 * - Soltar antes de tiempo cancela sin hacer nada.
 */
export function useHold(onDone?: () => void, durationMs = HOLD_MS) {
  const [phase, setPhase] = useState<HoldPhase>("idle");
  const fillRef = useRef<HTMLElement | null>(null);
  const raf = useRef(0);
  const t0 = useRef(0);
  const ticks = useRef(0);
  const holding = useRef(false);
  const done = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const setP = (p: number) => fillRef.current?.style.setProperty("--p", p.toFixed(4));

  const start = useCallback(() => {
    if (holding.current || done.current) return;
    holding.current = true;
    ticks.current = 0;
    t0.current = performance.now();
    if (fillRef.current) delete fillRef.current.dataset.back;
    setP(0);
    setPhase("holding");
    vibrate(12);

    const frame = () => {
      const p = Math.min(1, (performance.now() - t0.current) / durationMs);
      setP(p);
      const tick = Math.floor(p * 4);
      if (p < 1 && tick > ticks.current) {
        ticks.current = tick;
        vibrate(8);
      }
      if (p >= 1) {
        holding.current = false;
        done.current = true;
        vibrate([40, 50, 90]);
        setPhase("done");
        onDoneRef.current?.();
        return;
      }
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  }, [durationMs]);

  const end = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    // El relleno vuelve suave (transición CSS solo con data-back); mientras se llena no hay transición.
    if (fillRef.current) fillRef.current.dataset.back = "1";
    setPhase("cancelled");
    setP(0);
  }, []);

  const reset = useCallback(() => {
    done.current = false;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    setP(0);
    setPhase("idle");
  }, []);

  // Si la pestaña pierde el foco a mitad del gesto, se cancela (no queda «pegado»).
  useEffect(() => {
    const stop = () => end();
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", stop);
      cancelAnimationFrame(raf.current);
    };
  }, [end]);

  /** Props para el botón: puntero (dedo o mouse) y teclado (Espacio o Enter mantenidos). */
  const bind = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      start();
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (e.repeat) return;
      start();
    },
    onKeyUp: (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      end();
    },
    onBlur: end,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  return { phase, fillRef, bind, reset };
}
