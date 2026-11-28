"use client";

import Link from "next/link";
import { useState } from "react";
import { landing as L } from "@/copy/landing";
import { formatUSDC } from "@/lib/format";
import { PRESET_ORDER, PRESETS } from "@/lib/mock";
import type { PresetId } from "@/lib/types";
import { Estiron, estironLabel } from "./estiron";

const MONTOS = [20, 300, 1500] as const;

/** Hora de salida contada desde «el sábado a las 11:41 p. m.» (la historia de Camila). */
const SALIDA: Record<number, string> = {
  12: "el domingo a las 11:41 a. m.",
  24: "el domingo a las 11:41 p. m.",
  72: "el martes a las 11:41 p. m.",
};

/**
 * Hero de la landing: la palabra es el reloj. El panel «Pruébalo» (monto × preset)
 * estira la palabra: 20 USDC → «Awanta.», 1,500 en Equilibrado → 24 «a», Estricto → 72.
 * Reemplaza las tres tarjetas de «Cómo funciona» y la tabla de presets.
 */
export function LandingHero() {
  const [monto, setMonto] = useState<number>(1500);
  const [presetId, setPresetId] = useState<PresetId>("equilibrado");
  const p = PRESETS[presetId];
  const espera = monto > p.limiteDiario;
  const horas = espera ? p.esperaHoras : 0;
  const P = L.pruebalo;

  return (
    <section aria-labelledby="hero-title" className="px-4 pb-14 pt-3 sm:px-8 lg:px-10 lg:pb-20">
      <div className="mx-auto max-w-[1360px]">
        <Estiron horas={horas} estirarAlEntrar label={estironLabel(horas)} className="estiron-landing -ml-[0.02em]" />

        <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[1.08fr_1fr] lg:items-center lg:gap-12">
          <div>
            <h1 id="hero-title" className="t-oral text-[40px] sm:text-display-xl">
              <span className="sr-only">Awanta. </span>
              {L.hero.titulo} <span className="text-tinta-600">{L.hero.tituloB}</span>
            </h1>
            <p className="mt-4 max-w-[38ch] text-lg text-tinta-700 sm:text-[21px] sm:leading-[1.45]">{L.hero.lead}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/app?probar=1" className="btn btn-pill btn-tinta min-h-[56px] sm:w-auto">
                {L.ctaProbar}
              </Link>
              <Link href="/app/crear" className="btn btn-pill btn-linea min-h-[56px] sm:w-auto">
                {L.ctaCrear}
              </Link>
            </div>
          </div>

          <div
            id="pruebalo"
            role="group"
            aria-labelledby="pruebalo-title"
            className="scroll-mt-24 rounded-[22px] border-2 border-tinta-900 bg-papel px-4 pb-5 pt-5 sm:px-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <h2 id="pruebalo-title" className="text-[17px] font-bold leading-snug">
                {P.titulo}
              </h2>
              <span className="chip chip-practica">
                <span className="chip-dot" aria-hidden="true" />
                {P.chip}
              </span>
            </div>

            <Segmented
              label={P.monto}
              options={MONTOS.map((m) => ({ value: String(m), label: `${formatUSDC(m)} USDC` }))}
              value={String(monto)}
              onChange={(v) => setMonto(Number(v))}
            />
            <Segmented
              label={P.preset}
              options={PRESET_ORDER.map((id) => ({ value: id, label: PRESETS[id].nombre }))}
              value={presetId}
              onChange={(v) => setPresetId(v as PresetId)}
            />

            <div className="mt-4 border-t-2 border-dashed border-cielo-2 pt-3.5" aria-live="polite">
              <p className="min-h-[2.75em] text-[19px] font-semibold leading-snug sm:min-h-0">
                {espera
                  ? P.espera(formatUSDC(monto), p.esperaHoras, SALIDA[p.esperaHoras] ?? "")
                  : P.instante(formatUSDC(monto))}
              </p>
              <p className="mt-1 text-[15px] text-tinta-700">
                {espera ? P.esperaSub : P.instanteSub(formatUSDC(p.limiteDiario))} {P.contexto}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="mb-1.5 text-[15px] text-tinta-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              className={`num min-h-[48px] rounded-pill border-2 px-4 text-[17px] font-bold transition-colors duration-base ${
                on ? "border-tinta-900 bg-tinta-900 text-papel" : "border-cielo-2 bg-transparent text-tinta-900 hover:border-tinta-900"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
