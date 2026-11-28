"use client";

import { useRef } from "react";
import { t } from "@/copy/es-PE";
import { formatUSDC } from "@/lib/format";
import { PRESET_ORDER, PRESETS } from "@/lib/mock";
import type { PresetId } from "@/lib/types";
import { ArcoEspera } from "./arco";
import { IconCheck } from "./icons";

/** Grupo de presets como radiogroup (flechas para moverse). Equilibrado viene preseleccionado. */
export function PresetPicker({ value, onChange }: { value: PresetId; onChange: (id: PresetId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (dir: 1 | -1) => {
    const i = PRESET_ORDER.indexOf(value);
    const next = PRESET_ORDER[(i + dir + PRESET_ORDER.length) % PRESET_ORDER.length];
    onChange(next);
    refs.current[PRESET_ORDER.indexOf(next)]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={t.o3.grupoLabel}
      className="grid gap-3"
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          move(1);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(-1);
        }
      }}
    >
      {PRESET_ORDER.map((id, i) => {
        const p = PRESETS[id];
        const selected = value === id;
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(id)}
            className={`tarjeta-toque flex min-h-[72px] w-full items-start gap-3 rounded-card-sm p-5 text-left transition-colors duration-base ${
              selected
                ? "border-2 border-calma-700 bg-calma-50 shadow-soft"
                : "border border-arena-200 bg-white shadow-1 hover:border-arena-400"
            }`}
          >
            <span
              aria-hidden="true"
              className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                selected ? "border-tinta-900 bg-tinta-900 text-white" : "border-arena-400 bg-white"
              }`}
            >
              {selected && <IconCheck size={14} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-display text-xl font-bold">{p.nombre}</span>
                {p.recomendado && <span className="chip chip-safe">{t.o3.recomendado}</span>}
              </span>
              <span className="mt-0.5 block text-tinta-700">
                <span className="num">{t.o3.porDia(formatUSDC(p.limiteDiario))}</span> ·{" "}
                <span className="num font-semibold text-espera-txt">{t.o3.espera(p.esperaHoras)}</span>
              </span>
              {/* El arco: cuanto más larga la espera, más alta la tapa (decorativo: el texto ya lo dice) */}
              <ArcoEspera progreso={p.esperaHoras / 72} size="sm" className="!mx-0 mt-2" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
