"use client";

import { useEffect, useId, useRef } from "react";
import { useAppDict } from "@/i18n/client";
import { useHold } from "@/components/landing/use-hold";
import { Check, PalmIcon } from "./icons";

/**
 * Signature gesture: hold the palm to confirm (1 s to stop, 3 s to move everything to safety).
 * Pointer and keyboard (Space or Enter held), vibration when the device has it, and screen-reader
 * announcements. Releasing early does nothing. If the action fails, the button returns to idle.
 * The hold is a UI guard. The chain does not know about it.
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
  /** The real action. If it throws, the gesture returns to idle. */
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

  // If the parent disables the button (for example the wait already ended), return to idle.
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
