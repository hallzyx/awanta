"use client";

import { useRef, useState } from "react";
import type { LandingDict } from "@/i18n/landing";
import { tpl } from "@/i18n/tpl";

type PresetKey = "tranquilo" | "equilibrado" | "estricto";

// Valores reales de la app (src/lib/presets.ts · PRD §8.2); los nombres vienen del diccionario.
const PRESETS: Record<PresetKey, { limite: number; horas: number; giro: number }> = {
  tranquilo: { limite: 100, horas: 12, giro: -60 },
  equilibrado: { limite: 30, horas: 24, giro: 0 },
  estricto: { limite: 10, horas: 72, giro: 60 },
};
const PRESET_ORDER: PresetKey[] = ["tranquilo", "equilibrado", "estricto"];
import { Knob } from "./palm";

/**
 * Perilla de reglas: Tranquilo · Equilibrado · Estricto. Un radiogroup accesible (flechas,
 * Inicio y Fin) que gira la perilla y muestra qué cambia, con montos de ejemplo.
 */
export function PresetsDial({ r, presets }: { r: LandingDict["reglas"]; presets: LandingDict["presets"] }) {
  const [sel, setSel] = useState<PresetKey>("equilibrado");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const p = PRESETS[sel];

  const choose = (k: PresetKey, focus = false) => {
    setSel(k);
    if (focus) refs.current[k]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const i = PRESET_ORDER.indexOf(sel);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % 3;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i + 2) % 3;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 2;
    if (next < 0) return;
    e.preventDefault();
    choose(PRESET_ORDER[next], true);
  };

  return (
    <div className="m-dial" data-reveal>
      <div className="m-dial__control">
        <Knob
          className="m-dial__knob"
          turn={p.giro}
          onPick={(g) => {
            const k = PRESET_ORDER.find((x) => PRESETS[x].giro === g);
            if (k) choose(k);
          }}
        />
        <div className="m-dial__seg" role="radiogroup" aria-label={r.grupo} onKeyDown={onKey}>
          {PRESET_ORDER.map((k) => (
            <button
              key={k}
              ref={(el) => {
                refs.current[k] = el;
              }}
              type="button"
              role="radio"
              aria-checked={sel === k}
              tabIndex={sel === k ? 0 : -1}
              className="m-dial__opt"
              onClick={() => choose(k)}
            >
              {presets[k].nombre}
            </button>
          ))}
        </div>
        <p className="m-dial__para">{presets[sel].para}</p>
      </div>

      <div className="m-dial__out" aria-live="polite">
        <dl className="m-dial__stats">
          <div className="m-dial__stat">
            <dt>{r.alToque}</dt>
            <dd>{tpl(r.alToqueValor, { n: p.limite })}</dd>
          </div>
          <div className="m-dial__stat">
            <dt>{r.espera}</dt>
            <dd>{tpl(r.esperaValor, { h: p.horas })}</dd>
          </div>
        </dl>
        <div className="m-dial__ex">
          <p className="m-dial__ex-t">{r.ejemplosTitulo}</p>
          <ul>
            {r.ejemplos.map((ex) => {
              const toque = ex.monto <= p.limite;
              return (
                <li key={ex.que} className={toque ? "is-toque" : "is-espera"}>
                  <span className="m-dial__ex-que">{ex.que}</span>
                  <span className="m-dial__ex-monto">${ex.monto}</span>
                  <span className="m-dial__ex-res">{toque ? r.resultadoToque : tpl(r.resultadoEspera, { h: p.horas })}</span>
                </li>
              );
            })}
          </ul>
          <p className="m-dial__ex-nota">{r.ejemplosNota}</p>
        </div>
      </div>
    </div>
  );
}
