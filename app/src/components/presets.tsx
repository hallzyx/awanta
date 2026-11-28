"use client";

import { useRef } from "react";
import { t } from "@/copy/es-PE";
import { formatUSDC } from "@/lib/format";
import { PRESET_ORDER, PRESETS } from "@/lib/mock";
import type { PresetId } from "@/lib/types";
import { IconCheck } from "./icons";

/** Reloj de arena con 1, 2 o 3 granos: pista visual de cuánto dura la espera. */
export function GrainsGlass({ granos }: { granos: 1 | 2 | 3 }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"
        fill="none"
        stroke="#1F5C55"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {[0, 1, 2].slice(0, granos).map((i) => (
        <circle key={i} cx={10 + i * 2} cy={18.2 - (i === 1 ? 1.2 : 0)} r="1.1" fill="#D9A03F" />
      ))}
    </svg>
  );
}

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
            className={`flex min-h-[72px] w-full items-center gap-3 rounded-lg p-4 text-left transition-colors duration-base ${
              selected
                ? "border-2 border-calma-700 bg-calma-50"
                : "border border-arena-200 bg-white hover:border-arena-400"
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                selected ? "border-calma-700 bg-calma-700 text-white" : "border-arena-400 bg-white"
              }`}
            >
              {selected && <IconCheck size={14} strokeWidth={3} />}
            </span>
            <span className="flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-semibold">{p.nombre}</span>
                {p.recomendado && <span className="chip chip-safe">{t.o3.recomendado}</span>}
              </span>
              <span className="mt-0.5 block text-tinta-700">
                <span className="num">{t.o3.porDia(formatUSDC(p.limiteDiario))}</span> ·{" "}
                <span className="num">{t.o3.espera(p.esperaHoras)}</span>
              </span>
            </span>
            <GrainsGlass granos={p.granos} />
          </button>
        );
      })}
    </div>
  );
}
