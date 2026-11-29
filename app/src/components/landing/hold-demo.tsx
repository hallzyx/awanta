"use client";

import { useEffect, useRef } from "react";
import type { LandingDict } from "@/i18n/landing";
import { Cord, Palm } from "./palm";
import { useHold } from "./use-hold";

/**
 * Live demo of the signature gesture: hold the palm for 1 s to stop a sample withdrawal.
 * Pointer and keyboard (Space or Enter held), vibration when available, and screen-reader
 * announcements. Releasing early cancels and changes nothing.
 */
export function HoldDemo({ d }: { d: LandingDict["demo"] }) {
  const t = d.tarjeta;
  const { phase, fillRef, bind, reset } = useHold();
  const retryRef = useRef<HTMLButtonElement>(null);
  const holdRef = useRef<HTMLButtonElement>(null);
  const wasDone = useRef(false);

  // After a stop, focus moves to "Try again". On reset, it returns to the palm.
  useEffect(() => {
    if (phase === "done") {
      wasDone.current = true;
      retryRef.current?.focus({ preventScroll: true });
    } else if (phase === "idle" && wasDone.current) {
      wasDone.current = false;
      holdRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  const isDone = phase === "done";
  const label = isDone ? d.boton.frenado : phase === "holding" ? d.boton.llenando : d.boton.reposo;
  const live = phase === "holding" ? d.vivo.llenando : phase === "cancelled" ? d.vivo.cancelado : isDone ? d.vivo.frenado : "";
  const visibleMsg = phase === "cancelled" ? d.cancelado : isDone ? t.sigue : d.nota;

  return (
    <div className="m-demo" data-phase={phase}>
      <div className="m-demo__device">
        <p className="m-demo__alert">
          <span className="m-demo__alert-dot" aria-hidden="true" />
          {t.aviso}
        </p>
        <div className="m-demo__card">
          <p className="m-demo__card-t">
            <span>{isDone ? t.frenado : t.espera}</span>
            <span>{isDone ? "" : t.sale}</span>
          </p>
          <p className={`m-demo__amt ${isDone ? "is-done" : ""}`}>{t.monto}</p>
          <Cord at={0.04} tied={isDone} className="m-demo__cord" />
          <p className="m-demo__dest">
            {t.destinoA} <b>{t.destinoB}</b> {t.destinoC}
          </p>
          <button
            ref={holdRef}
            type="button"
            className="m-hold m-hold--demo"
            data-phase={phase}
            aria-describedby="demo-instrucciones"
            aria-disabled={isDone || undefined}
            {...bind}
          >
            <span className="m-hold__fill" ref={fillRef} />
            <span className="m-hold__palm">
              {isDone ? (
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <Palm />
              )}
            </span>
            <span className="m-hold__label">{label}</span>
          </button>
        </div>
        <div className="m-demo__foot">
          <p className="m-demo__msg" aria-hidden="true">
            {visibleMsg}
          </p>
          {isDone && (
            <button ref={retryRef} type="button" className="m-btn m-btn--outline-tinta m-btn--sm" onClick={reset}>
              {d.reintentar}
            </button>
          )}
        </div>
      </div>
      <p id="demo-instrucciones" className="m-sr">
        {d.boton.instrucciones}
      </p>
      <p className="m-sr" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
