"use client";

import Link from "next/link";
import { useRef } from "react";
import { Knob } from "@/components/landing/palm";
import { useAppDict, useFmt } from "@/i18n/client";
import { presetNombre } from "@/i18n/app";
import { PRESET_ORDER, PRESETS } from "@/lib/presets";
import { money } from "@/lib/format";
import type { PresetId } from "@/lib/types";

const giroOf = (id: PresetId | "personal") => (id === "personal" ? 0 : PRESETS[id].giro);

/** Compact rules row next to the balance: the preset, and what can leave instantly today. */
export function KnobRow({
  presetId,
  disponible,
  href = "/app/rules",
}: {
  presetId: PresetId | "personal";
  disponible: number;
  href?: string;
}) {
  const t = useAppDict();
  const nombre = presetNombre(t, presetId);
  return (
    <Link href={href} className="ma-knobrow" aria-label={t.dial.knob(nombre, money(disponible))}>
      <Knob className="knob" turn={giroOf(presetId)} />
      <span>
        <span className="ma-knobrow__t" style={{ display: "block" }}>
          {t.dial.alToqueHoy(nombre, money(disponible))}
        </span>
        <span className="ma-knobrow__s" style={{ display: "block" }}>
          {PRESET_ORDER.map((id, i) => (
            <span key={id}>
              {i > 0 && " · "}
              {id === presetId ? <b>{t.presets[id].nombre}</b> : t.presets[id].nombre}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}

/**
 * Large preset dial: a radiogroup movable with arrows, Home, and End.
 * Shows today's instant limit and a wait. `esperaPracticaS` defaults to 60, which is what
 * this client writes on chain. The preset's 12/24/72 h are scaled onto that (countdown.ts).
 */
export function PresetDial({
  value,
  onChange,
  esperaPracticaS = 60,
  labelledBy,
}: {
  value: PresetId;
  onChange: (id: PresetId) => void;
  esperaPracticaS?: number;
  labelledBy?: string;
}) {
  const t = useAppDict();
  const fmt = useFmt();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = PRESETS[value];
  const copy = t.presets[value];
  const move = (i: number) => {
    const id = PRESET_ORDER[(i + PRESET_ORDER.length) % PRESET_ORDER.length];
    onChange(id);
    refs.current[PRESET_ORDER.indexOf(id)]?.focus();
  };
  return (
    <div className="ma-dial">
      <div className="ma-dial__knob">
        <Knob
          turn={p.giro}
          onPick={(g) => {
            const id = PRESET_ORDER.find((k) => PRESETS[k].giro === g);
            if (id && id !== value) onChange(id);
          }}
        />
      </div>
      <div className="ma-dial__seg" role="radiogroup" aria-labelledby={labelledBy}>
        {PRESET_ORDER.map((id, i) => (
          <button
            key={id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={id === value}
            tabIndex={id === value ? 0 : -1}
            onClick={() => onChange(id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                move(i + 1);
              }
              if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                move(i - 1);
              }
              if (e.key === "Home") {
                e.preventDefault();
                move(0);
              }
              if (e.key === "End") {
                e.preventDefault();
                move(PRESET_ORDER.length - 1);
              }
            }}
          >
            {t.presets[id].nombre}
          </button>
        ))}
      </div>
      <p className="ma-lead" aria-live="polite" style={{ textAlign: "center" }}>
        {copy.frase} {p.recomendado && <span className="ma-pill ma-pill--soft">{t.dial.recomendado}</span>}
      </p>
      <div className="ma-dial__facts">
        <div className="ma-fact">
          <p className="ma-fact__k">{t.dial.saleAlToque}</p>
          <p className="ma-fact__v">{money(p.limiteDiario)}</p>
          <p className="ma-fact__s">{t.dial.loDemas}</p>
        </div>
        <div className="ma-fact">
          <p className="ma-fact__k">{t.dial.esperaSeguridad}</p>
          <p className="ma-fact__v">{fmt.espera(esperaPracticaS)}</p>
        </div>
      </div>
    </div>
  );
}
