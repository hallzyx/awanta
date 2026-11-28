"use client";

import { useEffect, useState } from "react";
import { landing } from "@/copy/landing";
import { Hourglass } from "./brand";
import { IconCheck, IconLock } from "./icons";

const DEMO_SECONDS = 20;

/**
 * Mini P4 interactivo para la landing: una cuenta regresiva real de 20 s y un botón
 * «No fui yo, frenar» que funciona. Rotulado como ejemplo de Modo práctica.
 */
export function LandingDemo() {
  const [left, setLeft] = useState(DEMO_SECONDS);
  const [state, setState] = useState<"esperando" | "frenado" | "salio">("esperando");

  useEffect(() => {
    if (state !== "esperando") return;
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          setState("salio");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state]);

  const restart = () => {
    setLeft(DEMO_SECONDS);
    setState("esperando");
  };

  const d = landing.demo;
  const progress = 1 - left / DEMO_SECONDS;

  return (
    <figure className="relative mx-auto w-full max-w-[380px]">
      <div
        aria-hidden="true"
        className="absolute -inset-6 -z-10 rounded-[48px] bg-[radial-gradient(circle_at_50%_40%,#DDEDE8,transparent_70%)]"
      />
      <div className="rounded-[28px] border border-arena-200 bg-arena-50 p-5 shadow-3">
        <div className="flex items-center justify-between">
          <span className="chip chip-practica">
            <span className="chip-dot" aria-hidden="true" />
            Modo práctica
          </span>
          <span className="text-xs text-tinta-500">{d.caption.split(" · ")[0]}</span>
        </div>

        {state === "frenado" ? (
          <div className="grid min-h-[380px] place-items-center text-center" role="status">
            <div className="grid justify-items-center gap-3">
              <span className="grid h-20 w-20 animate-pop place-items-center rounded-full bg-calma-700 text-white">
                <IconCheck size={40} strokeWidth={2.6} />
              </span>
              <p className="font-display text-2xl font-semibold">{d.frenado}</p>
              <p className="text-tinta-700">{d.frenadoSub}</p>
              <button type="button" className="btn-link" onClick={restart}>
                {d.otraVez}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-4">
            <div className="grid justify-items-center gap-2 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-espera-100">
                <Hourglass size={40} duration={4} />
              </span>
              <span className={`chip ${state === "salio" ? "chip-safe" : "chip-wait"}`}>
                {state === "salio" ? d.salio : d.chip}
              </span>
              <p className="num text-3xl font-bold tracking-[-0.02em]">{d.monto} USDC</p>
              <p className="text-tinta-700">
                a <b className="text-tinta-900">{d.destino}</b> <span className="num">(…{d.ult4})</span>
              </p>
            </div>

            <div className="rounded-lg border border-arena-200 bg-white p-4 text-center shadow-1">
              <p className="text-tinta-700">{d.saleEn}</p>
              <p className="num text-4xl font-bold tracking-[-0.02em]" aria-hidden="true">
                {left}
                <span className="ml-1 text-[22px] font-semibold text-tinta-700">s</span>
              </p>
              <span className="sr-only">{`${d.saleEn} ${left} segundos`}</span>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-arena-100" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-espera-400 transition-[width] duration-1000 ease-linear"
                  style={{ width: `${Math.max(3, progress * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-tinta-500">{state === "salio" ? d.salioSub : d.practica}</p>
            </div>

            <p className="flex items-start gap-2 rounded-md bg-calma-50 p-3 text-tinta-900">
              <IconLock size={20} className="mt-0.5 shrink-0 text-calma-700" />
              {d.calma}
            </p>

            {state === "salio" ? (
              <button type="button" className="btn btn-secondary" onClick={restart}>
                {d.otraVez}
              </button>
            ) : (
              <button type="button" className="btn btn-stop" onClick={() => setState("frenado")}>
                {d.frenar}
              </button>
            )}
          </div>
        )}
      </div>
      <figcaption className="mt-3 text-center text-xs text-tinta-500">{d.caption}</figcaption>
    </figure>
  );
}
