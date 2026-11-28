"use client";

import { useEffect, useId, useRef } from "react";
import { useAppDict } from "@/i18n/client";
import { useHold } from "@/components/landing/use-hold";
import { Check, PalmIcon } from "./icons";

/**
 * Gesto firma: mantener la palma para confirmar (frenar 1 s; poner a salvo 3 s).
 * Puntero y teclado (Espacio o Enter mantenidos), vibración si existe y anuncios para lector de
 * pantalla. Soltar antes no hace nada. Si la acción falla, el botón vuelve a su estado inicial.
 */
export function HoldButton({
  label,
  holdingLabel,
  doneLabel,
  hint,
  instructions,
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
  const t = useAppDict();
  const labelText = label ?? t.hold.frenar;
  const holdingText = holdingLabel ?? t.hold.frenando;
  const doneText = doneLabel ?? t.hold.frenandoRed;
  const help = instructions ?? t.hold.instrucciones;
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

  const text = phase === "done" ? doneText : phase === "holding" ? holdingText : labelText;
  const live = phase === "holding" ? holdingText : phase === "cancelled" ? t.hold.soltaste : phase === "done" ? doneText : "";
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
          {phase === "idle" && !hint && segs > 1 && <span className="ma-hold__hint">{t.chrome.segundos(segs)}</span>}
        </span>
      </button>
      <p className={`ma-hold-msg ${msgTone === "nube" ? "ma-hold-msg--nube" : ""}`} aria-hidden="true">
        {phase === "cancelled" ? t.hold.soltaste : ""}
      </p>
      <p id={`${id}-i`} className="ma-sr">
        {help}
      </p>
      <p className="ma-sr" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
