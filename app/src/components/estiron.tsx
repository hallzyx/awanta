"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * «Awantaaaa.» — la palabra estirada (docs/design/redesign/01-recommendation.md).
 * Cada «a» después de «Awanta» es una hora de espera: 0 → «Awanta.» (sale al instante),
 * 24 → Equilibrado, 72 → Estricto. Las «a» decrecen (0.8em × (1 − 0.6·t)) y se aclaran
 * de --espera-a-ini a --espera-a-fin; el punto final cierra la frase como una voz que baja.
 *
 * Ajuste al ancho sin depender de la fuente: el tamaño de la fila de «a» es CSS puro
 * (100cqw ÷ ancho natural en em). El servidor pone una estimación (--w); en el cliente se
 * mide el ancho real (--w-m) al montar, al cambiar las horas y cuando la fuente termina de
 * cargar. Nunca se parte en líneas (nowrap) ni desborda la página (overflow: hidden).
 *
 * Accesibilidad: role="img" con el dato real en aria-label («Awanta: este retiro espera
 * 24 horas»); las «a» son decorativas y nunca se leen sueltas. En P4 va entera aria-hidden
 * porque el texto ya dice la hora. Sin animación en bucle; con prefers-reduced-motion no
 * hay estirón ni transición de tamaño (globals.css).
 * Todo son <span> para poder ir dentro de botones (P2).
 */

// Medidas de Bricolage Grotesque 800, wdth 75, opsz 96 (en em). Solo son la estimación
// del primer pintado: el cliente las reemplaza por la medida real.
const A_ADV = 0.327; // avance de una «a» con letter-spacing −0.04em
const DOT_ADV = 0.19; // avance del punto
const ROOT_EM = 2.44; // ancho de «Awanta»

const INI = [0x8a, 0x5a, 0x10]; // --espera-a-ini
const FIN = [0xd9, 0xa0, 0x3f]; // --espera-a-fin

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function aSize(i: number, n: number) {
  const t = n <= 1 ? 0 : i / (n - 1);
  return 0.8 * (1 - 0.6 * t);
}

function aColor(i: number, n: number) {
  const t = n <= 1 ? 0 : i / (n - 1);
  return `rgb(${INI.map((v, j) => Math.round(v + (FIN[j] - v) * t)).join(",")})`;
}

export function estironLabel(horas: number) {
  if (horas <= 0) return "Awanta: este retiro sale al instante";
  return `Awanta: este retiro espera ${horas} ${horas === 1 ? "hora" : "horas"}`;
}

export function Estiron({
  horas,
  size = "hero",
  encendidas,
  label,
  decorativa = false,
  estirarAlEntrar = false,
  className = "",
  style,
}: {
  /** Número de «a» (horas de espera). 0 = «Awanta.» */
  horas: number;
  /** hero: la palabra completa, gigante (landing, P1). inline: solo las «a», 32 px (P2, P4). */
  size?: "hero" | "inline";
  /** Inline (P4): cuántas «a» siguen encendidas; las últimas se apagan a medida que pasa el tiempo. */
  encendidas?: number;
  /** Texto accesible con el dato real. Por defecto: «Awanta: este retiro espera N horas». */
  label?: string;
  /** aria-hidden: cuando el texto de al lado ya dice la hora (P4). */
  decorativa?: boolean;
  /** Se estira una sola vez al aparecer (1.2 s, sin bucle). */
  estirarAlEntrar?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const n = Math.max(0, Math.round(horas));
  const hero = size === "hero";
  const boxRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const asRef = useRef<HTMLSpanElement>(null);
  const runRef = useRef<HTMLSpanElement>(null);

  // Desde qué «a» se anima la entrada: al montar (estirón) o las nuevas al crecer.
  const [prevN, setPrevN] = useState(n);
  const [from, setFrom] = useState(estirarAlEntrar ? 0 : n);
  if (n !== prevN) {
    setPrevN(n);
    setFrom(n > prevN ? prevN : n);
  }
  const span = Math.max(1, n - from);
  const step = Math.min(60, (estirarAlEntrar && from === 0 ? 1200 : 700) / span);

  // Estimación para el primer pintado (servidor y cliente dan lo mismo: sin desajuste).
  let wEst = DOT_ADV;
  for (let i = 0; i < n; i++) wEst += aSize(i, n) * A_ADV;
  if (!hero) wEst -= DOT_ADV;

  useIsoLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      const as = asRef.current;
      const run = runRef.current;
      const word = wordRef.current;
      const root = rootRef.current;
      if (!as || !run || !word) return;
      const fs = parseFloat(getComputedStyle(as).fontSize);
      if (fs > 1 && run.offsetWidth > 0) box.style.setProperty("--w-m", (run.offsetWidth / fs).toFixed(4));
      const wfs = parseFloat(getComputedStyle(word).fontSize);
      if (root && wfs > 1) box.style.setProperty("--root", (root.offsetWidth / wfs).toFixed(4));
    };
    measure();
    let alive = true;
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    fonts?.ready.then(() => alive && measure());
    fonts?.addEventListener?.("loadingdone", measure);
    return () => {
      alive = false;
      fonts?.removeEventListener?.("loadingdone", measure);
    };
  }, [n, hero]);

  const a11y = decorativa
    ? { "aria-hidden": true as const }
    : { role: "img" as const, "aria-label": label ?? estironLabel(n) };

  return (
    <span
      ref={boxRef}
      className={`estiron-box ${className}`}
      style={{ ["--w" as string]: wEst.toFixed(4), ["--root" as string]: hero ? ROOT_EM : 0, ...style }}
    >
      <span
        ref={wordRef}
        {...a11y}
        data-espera={n > 0}
        className={`estiron ${hero ? "estiron-hero" : "estiron-inline"}`}
      >
        {hero && (
          <span ref={rootRef} className="estiron-root" aria-hidden="true">
            Awanta
          </span>
        )}
        <span
          ref={asRef}
          className="estiron-as"
          aria-hidden="true"
        >
          <span ref={runRef} className="estiron-run">
            {Array.from({ length: n }, (_, i) => {
              const off = encendidas !== undefined && i >= encendidas;
              const anim = i >= from;
              return (
                <span
                  key={i}
                  className={`estiron-a${anim ? " estiron-a--in" : ""}`}
                  style={{
                    fontSize: `${aSize(i, n).toFixed(4)}em`,
                    color: off ? "var(--cielo-2)" : aColor(i, n),
                    transition: "color 600ms var(--ease-out)",
                    animationDelay: anim ? `${Math.round((i - from) * step)}ms` : undefined,
                  }}
                >
                  a
                </span>
              );
            })}
            {hero && <span className="estiron-dot">.</span>}
          </span>
        </span>
      </span>
    </span>
  );
}
