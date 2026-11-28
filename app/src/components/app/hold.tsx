"use client";

import { useEffect, useId, useRef } from "react";
import { app } from "@/copy/app";
import { useHold } from "@/components/landing/use-hold";
import { Check, PalmIcon } from "./icons";

/**
 * Gesto firma: mantener la palma para confirmar (frenar 1 s; poner a salvo 3 s).
 * Puntero y teclado (Espacio o Enter mantenidos), vibración si existe y anuncios para lector de
 * pantalla. Soltar antes no hace nada. Si la acción falla, el botón vuelve a su estado inicial.
 */
export function HoldButton({
  label = app.hold.frenar,
  holdingLabel = app.hold.frenando,
  doneLabel = app.hold.frenandoRed,
  hint,
  instructions = app.hold.instrucciones,
  ms = 1000,
  onDone,
  variant = "white",
  disabled,
  msgTone = "azul",
}: {
  label?: string;
  holdingLabel?: string;
  doneLabel?: string;
  hint?: string;
  instructions?: string;
  ms?: number;
  /** La acción real. Si lanza, el gesto se reinicia. */
  onDone: () => Promise<unknown>;
  variant?: "white" | "tinta" | "outline";
  disabled?: boolean;
  msgTone?: "azul" | "nube";
}) {
  const id = useId();
  const running = useRef(false);
  const resetRef = useRef<() => void>(() => {});
  const { phase, fillRef, bind, reset } = useHold(() => {
    if (running.current) return;
    running.current = true;
    void onDone()
      .catch(() => resetRef.current())
      .finally(() => {
        running.current = false;
      });
  }, ms);
  useEffect(() => {
    resetRef.current = reset;
  }, [reset]);

  // Si se deshabilita desde fuera (p. ej. ya venció), vuelve a reposo.
  useEffect(() => {
    if (disabled && phase !== "idle" && !running.current) reset();
  }, [disabled, phase, reset]);

  const text = phase === "done" ? doneLabel : phase === "holding" ? holdingLabel : label;
  const live = phase === "holding" ? holdingLabel : phase === "cancelled" ? app.hold.soltaste : phase === "done" ? doneLabel : "";
  const segs = Math.round(ms / 1000);

  return (
    <div>
      <button
        type="button"
        className={`ma-hold ${variant === "tinta" ? "ma-hold--tinta" : variant === "outline" ? "ma-hold--outline" : ""}`}
        data-phase={phase}
        aria-describedby={`${id}-i`}
        aria-disabled={disabled || phase === "done" || undefined}
        {...(disabled ? {} : bind)}
      >
        <span className="ma-hold__fill" ref={fillRef} />
        <span className="ma-hold__palm">{phase === "done" ? <Check /> : <PalmIcon />}</span>
        <span className="ma-hold__label">
          {text}
          {hint && phase === "idle" && <span className="ma-hold__hint">{hint}</span>}
          {phase === "idle" && !hint && segs > 1 && <span className="ma-hold__hint">{segs} segundos</span>}
        </span>
      </button>
      <p className={`ma-hold-msg ${msgTone === "nube" ? "ma-hold-msg--nube" : ""}`} aria-hidden="true">
        {phase === "cancelled" ? app.hold.soltaste : ""}
      </p>
      <p id={`${id}-i`} className="ma-sr">
        {instructions}
      </p>
      <p className="ma-sr" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
