"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { t } from "@/copy/es-PE";

const HOLD_MS = 3000;

/**
 * El gesto «Aguanta» (identidad «La Tapa»): mantener presionado 3 s mientras la tapa se llena
 * de lúcuma desde abajo, con la háptica a-guan-ta.
 * - Puntero: pointerdown inicia; pointerup/leave/cancel cancela.
 * - Teclado: mantener Espacio o Enter (sin repetición).
 * - Con prefers-reduced-motion la barra no anima y la etiqueta cuenta 3, 2, 1.
 * - Tras 2 sueltas antes de tiempo se ofrece la alternativa en dos pasos (onAlternative).
 */
export function HoldButton({
  onComplete,
  onAlternative,
  disabled,
}: {
  onComplete: () => void;
  onAlternative: () => void;
  disabled?: boolean;
}) {
  const [holding, setHolding] = useState(false);
  const [count, setCount] = useState(3);
  const [released, setReleased] = useState(false);
  const [earlyReleases, setEarlyReleases] = useState(0);
  const timer = useRef<number | null>(null);
  const ticker = useRef<number | null>(null);
  const started = useRef(0);
  const helpId = useId();

  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (ticker.current) window.clearInterval(ticker.current);
    timer.current = null;
    ticker.current = null;
  };

  const begin = useCallback(() => {
    if (disabled || timer.current) return;
    setReleased(false);
    setHolding(true);
    setCount(3);
    started.current = Date.now();
    // Háptica firma «a-guan-ta»: corto, corto, largo
    navigator.vibrate?.([18, 70, 18, 70, 60]);
    ticker.current = window.setInterval(() => {
      const left = 3 - Math.floor((Date.now() - started.current) / 1000);
      setCount((prev) => {
        if (left !== prev && left > 0) navigator.vibrate?.(10);
        return Math.max(1, left);
      });
    }, 100);
    timer.current = window.setTimeout(() => {
      clear();
      setHolding(false);
      navigator.vibrate?.(30);
      onComplete();
    }, HOLD_MS);
  }, [disabled, onComplete]);

  const end = useCallback(() => {
    if (!timer.current) return;
    clear();
    setHolding(false);
    setReleased(true);
    setEarlyReleases((n) => n + 1);
  }, []);

  useEffect(() => clear, []);

  return (
    <div className="grid gap-2">
      <button
        type="button"
        className="btn hold hold-tapa flex-col gap-0 text-lg leading-tight"
        data-holding={holding}
        disabled={disabled}
        aria-describedby={helpId}
        onPointerDown={(e) => {
          e.preventDefault();
          begin();
        }}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            begin();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === " " || e.key === "Enter") end();
        }}
        onBlur={end}
      >
        <span className="hold-fill" aria-hidden="true" />
        <span className="relative">{holding ? t.p5.holdCuenta(count) : t.p5.hold}</span>
        {!holding && <span className="relative text-[15px] font-bold">{t.p5.holdSub}</span>}
      </button>
      <p id={helpId} className="text-center text-xs text-tinta-500">
        <span className="sr-only">{t.p5.holdAria}</span>
        <span aria-hidden="true">{t.p5.holdAyuda}</span>
      </p>
      <p className="min-h-6 text-center text-tinta-900" aria-live="polite">
        {holding ? <span className="sr-only">{t.p5.holdCuenta(count)}</span> : released ? t.p5.holdSolto : ""}
      </p>
      {earlyReleases >= 2 && (
        <button type="button" className="btn-link justify-center" onClick={onAlternative}>
          {t.p5.holdAlt}
        </button>
      )}
    </div>
  );
}
