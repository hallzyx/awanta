"use client";

import Link from "next/link";
import { useRef } from "react";
import { Knob } from "@/components/landing/palm";
import { PRESET_ORDER, PRESETS } from "@/lib/presets";
import { formatEspera, money } from "@/lib/format";
import type { PresetId } from "@/lib/types";

const giroOf = (id: PresetId | "personal") => (id === "personal" ? 0 : PRESETS[id].giro);

/** Fila compacta de la perilla junto al saldo: «Equilibrado · $30 al toque hoy». */
export function KnobRow({
  presetId,
  disponible,
  href = "/app/reglas",
}: {
  presetId: PresetId | "personal";
  disponible: number;
  href?: string;
}) {
  const nombre = presetId === "personal" ? "Reglas personales" : PRESETS[presetId].nombre;
  return (
    <Link href={href} className="ma-knobrow" aria-label={`Tus reglas: ${nombre}. ${money(disponible)} pueden salir al toque hoy. Cambiar reglas`}>
      <Knob className="knob" turn={giroOf(presetId)} />
      <span>
        <span className="ma-knobrow__t" style={{ display: "block" }}>
          {nombre} · {money(disponible)} al toque hoy
        </span>
        <span className="ma-knobrow__s" style={{ display: "block" }}>
          {PRESET_ORDER.map((id, i) => (
            <span key={id}>
              {i > 0 && " · "}
              {id === presetId ? <b>{PRESETS[id].nombre}</b> : PRESETS[id].nombre}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}

/**
 * Perilla grande para elegir reglas: radiogroup con índice móvil (flechas, Inicio, Fin).
 * Muestra lo que sale al toque y la espera (en práctica: 60 s; con plata real, la del preset).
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
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = PRESETS[value];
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
            {PRESETS[id].nombre}
          </button>
        ))}
      </div>
      <p className="ma-lead" aria-live="polite" style={{ textAlign: "center" }}>
        {p.frase} {p.recomendado && <span className="ma-pill ma-pill--soft">Recomendado</span>}
      </p>
      <div className="ma-dial__facts">
        <div className="ma-fact">
          <p className="ma-fact__k">Sale al toque por día</p>
          <p className="ma-fact__v">{money(p.limiteDiario)}</p>
          <p className="ma-fact__s">Lo demás espera</p>
        </div>
        <div className="ma-fact">
          <p className="ma-fact__k">Espera de seguridad</p>
          <p className="ma-fact__v">{formatEspera(esperaPracticaS)}</p>
          <p className="ma-fact__s">Con plata real: {p.esperaHoras} h</p>
        </div>
      </div>
    </div>
  );
}
