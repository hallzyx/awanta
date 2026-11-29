"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type HoldPhase = "idle" | "holding" | "cancelled" | "done";

/** Length of the signature gesture: hold the palm for 1 s (docs/design/propuestas/README.md). */
export const HOLD_MS = 1000;

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    // Some browsers block vibration without a prior gesture. That is fine.
  }
}

/**
 * Logic of "hold to stop".
 * - Progress (0–1) is written as the CSS variable `--p` on `fillRef` every frame. React does
 *   not re-render per frame; CSS paints it with a transform.
 * - A soft vibration at the start and at each quarter; a strong one on completion.
 * - Releasing early cancels and changes nothing.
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
    // The fill eases back (a CSS transition only with data-back). While filling there is no transition.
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

  // If the tab loses focus mid-gesture, cancel it so the button does not stay stuck.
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

  /** Button props: pointer (finger or mouse) and keyboard (Space or Enter held). */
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
