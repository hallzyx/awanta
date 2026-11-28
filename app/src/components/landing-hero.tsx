"use client";

import Link from "next/link";
import { useState } from "react";
import { landing as L } from "@/copy/landing";
import { formatUSDC } from "@/lib/format";
import { PRESET_ORDER, PRESETS } from "@/lib/mock";
import type { PresetId } from "@/lib/types";
import { ArcoVentana } from "./arco";
import { IconCheck, IconHourglass } from "./icons";
import { Acento, Etiqueta, Wincha } from "./wincha";

const MONTOS = [20, 300, 1500] as const;

/** Hora de salida contada desde «el sábado a las 11:41 p. m.» (la historia de Camila). */
const SALIDA: Record<number, string> = {
  12: "el domingo a las 11:41 a. m.",
  24: "el domingo a las 11:41 p. m.",
  72: "el martes a las 11:41 p. m.",
};

/**
 * Hero «La Tapa»: titular en Fraunces y la ventana-baúl lúcuma con el peor caso dentro.
 * «Pruébalo» (monto × baúl) cambia de estado a la vista: sale al instante (barra hoja) ↔
 * espera (la costura de horas se dibuja de nuevo: 12/24/72 puntadas).
 */
export function LandingHero() {
  const [monto, setMonto] = useState<number>(1500);
  const [presetId, setPresetId] = useState<PresetId>("equilibrado");
  const p = PRESETS[presetId];
  const espera = monto > p.limiteDiario;
    const P = L.pruebalo;

  return (
    <section aria-labelledby="hero-title" className="pb-[var(--sec-y)] pt-4 sm:pt-8">
      <div className="contenedor">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-14">
          {/* La ventana-baúl: el peor caso vive dentro de la tapa (primero en móvil) */}
          <ArcoVentana className="tapa-cierra order-first grid min-h-[360px] content-start justify-items-center px-8 pt-[22%] text-center sm:min-h-[440px] sm:pt-[18%] lg:order-last lg:min-h-[540px]" correa="80%">
            <p className="relative max-w-[26ch] font-bold">{L.hero.peorA}</p>
            <p className="saldo relative mt-1 text-[3.25rem] leading-none sm:text-[4.5rem]">{L.hero.peorB}</p>
            <p className="relative mt-2 max-w-[30ch] text-[15px] font-bold">{L.hero.peorC}</p>
          </ArcoVentana>
          <div className="lg:pb-4">
            <Etiqueta>{L.hero.etiqueta}</Etiqueta>
            <h1 id="hero-title" className="t-oral mt-6 text-[clamp(3rem,7.4vw,6.5rem)]">
              <span className="sr-only">Awanta. </span>
              {L.hero.titulo} <Acento>{L.hero.acento}</Acento>
              <br />
              {L.hero.tituloB}
            </h1>
            <p className="bajada mt-6">{L.hero.lead}</p>
            <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-8">
              <Link href="/app?probar=1" className="btn btn-pill btn-tinta min-h-[56px] px-8 shadow-soft sm:w-auto">
                {L.ctaProbar}
              </Link>
              <Link href="/app/crear" className="btn-link text-tinta-900">
                {L.ctaCrear}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid lg:mt-20 lg:grid-cols-[minmax(0,620px)] lg:justify-center">
          <div
            id="pruebalo"
            role="group"
            aria-labelledby="pruebalo-title"
            className="tarjeta scroll-mt-24 rounded-[28px] p-5 sm:p-8"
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

            {/* El estado se ve antes de leerse: barra calma (al instante) o wincha ámbar (espera) */}
            <div
              className={`mt-6 rounded-card-sm p-4 transition-colors duration-[var(--mov-calma)] sm:p-5 ${espera ? "bg-espera-100" : "bg-calma-50"}`}
              aria-live="polite"
            >
              <p className="flex items-center gap-2.5 text-[19px] font-bold leading-snug">
                <span
                  aria-hidden="true"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${espera ? "bg-espera-300 text-tinta-900" : "bg-calma-700 text-white"}`}
                >
                  {espera ? <IconHourglass size={18} /> : <IconCheck size={18} strokeWidth={2.6} />}
                </span>
                <span className="num">{espera ? P.espera(formatUSDC(monto), p.esperaHoras) : P.instante(formatUSDC(monto))}</span>
              </p>
              <div className="mt-4" key={`${monto}-${presetId}`}>
                {espera ? (
                  <Wincha horas={p.esperaHoras} />
                ) : (
                  <span aria-hidden="true" className="block h-[22px] pt-[6px]">
                    <span className="wincha-instante dibuja block w-[22%]" />
                  </span>
                )}
              </div>
              <p className="mt-3 text-[15px] text-tinta-700">
                {espera ? P.esperaSub(SALIDA[p.esperaHoras] ?? "") : P.instanteSub(formatUSDC(p.limiteDiario))}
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
    <fieldset className="mt-5">
      <legend className="mb-2 text-[15px] text-tinta-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.value)}
              className={`num min-h-[48px] rounded-pill border-2 px-4 text-[17px] font-bold transition-[background-color,border-color,color,transform] duration-[var(--mov-instante)] active:scale-[0.97] ${
                on ? "border-tinta-900 bg-tinta-900 text-papel" : "border-tinta-900/25 bg-white text-tinta-900 hover:border-tinta-900"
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
