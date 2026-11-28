"use client";

// «La wincha de horas» (docs/design/redesign/04-visual-didactico.md): la cola de «Awantaaa»
// desenrollada como una cinta métrica. Cada marca es una hora de espera. Es el hilo que une
// las secciones de la landing y las pantallas de la app.
// Todo lo de este archivo es decorativo (aria-hidden): el dato siempre va en texto al lado.

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Tono = "tinta" | "calma" | "espera" | "frenar" | "noche" | "linea";

const TONOS: Record<Tono, string> = {
  tinta: "bg-tinta-900 text-papel",
  calma: "bg-calma-700 text-white",
  espera: "bg-espera-300 text-tinta-900",
  frenar: "bg-tinta-900 text-papel", // el grana queda solo para la acción de frenar
  noche: "bg-espera-300 text-tinta-900",
  linea: "border-2 border-tinta-900 bg-white text-tinta-900",
};

/** Número en círculo (badge) para pasos y secciones. */
export function Numero({
  n,
  tono = "tinta",
  size = "md",
  className = "",
  style,
}: {
  n: React.ReactNode;
  tono?: Tono;
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: CSSProperties;
}) {
  const s = size === "sm" ? "numero-sm" : size === "lg" ? "numero-lg" : "";
  return (
    <span aria-hidden="true" className={`numero ${s} ${TONOS[tono]} ${className}`} style={style}>
      {n}
    </span>
  );
}

/** Etiqueta de sección: número + rótulo + un trozo de wincha. Con `hilo`, un tramo vertical
 *  de wincha baja desde la sección anterior hasta el número (el conector entre secciones). */
export function Etiqueta({
  n,
  children,
  tono = "tinta",
  hilo = true,
  oscura = false,
}: {
  n?: number;
  children: React.ReactNode;
  tono?: Tono;
  hilo?: boolean;
  oscura?: boolean;
}) {
  return (
    <p className={`etiqueta ${oscura ? "text-espera-300" : "text-tinta-900"}`}>
      {n !== undefined && (
        <span className={`inline-grid ${hilo ? "etiqueta-hilo" : ""}`}>
          <Numero n={String(n).padStart(2, "0")} tono={tono} size="sm" />
        </span>
      )}
      <span>{children}</span>
      <span aria-hidden="true" className="etiqueta-cola" />
    </p>
  );
}

/** Palabra de acento del titular, subrayada con una wincha. */
export function Acento({ children, tono = "espera" }: { children: React.ReactNode; tono?: "espera" | "calma" | "noche" }) {
  const cls = tono === "calma" ? "acento acento-calma" : tono === "noche" ? "acento acento-noche" : "acento";
  return <span className={cls}>{children}</span>;
}

/**
 * La wincha: `horas` marcas. `encendidas` (por defecto todas) siguen en ámbar; las demás se
 * apagan (la espera avanzando). `corte` (0–1) la corta con el pin ladrillo (frenado).
 * `tic` hace latir la próxima hora en irse: es el único movimiento ambiental permitido y solo
 * corre dentro de un contenedor con data-en-vista="true".
 * `dibuja` la desenrolla una vez al aparecer (o al montarse tras un cambio de estado).
 */
export function Wincha({
  horas,
  encendidas,
  corte,
  tic = false,
  dibuja = true,
  i = 0,
  className = "",
}: {
  horas: number;
  encendidas?: number;
  corte?: number;
  tic?: boolean;
  dibuja?: boolean;
  i?: number;
  className?: string;
}) {
  const n = Math.max(1, Math.round(horas));
  const on = encendidas ?? n;
  const cut = corte !== undefined ? Math.round(corte * n) : undefined;
  const ticIdx = tic && on > 0 && on <= n ? on - 1 : -1;
  return (
    <span
      aria-hidden="true"
      className={`wincha ${cut !== undefined ? "wincha-cortada" : ""} ${dibuja ? "dibuja" : ""} ${className}`}
      style={{ ["--i" as string]: i, ["--corte" as string]: cut !== undefined ? `${(cut / n) * 100}%` : undefined }}
    >
      {Array.from({ length: n }, (_, k) => {
        const off = k >= on || (cut !== undefined && k >= cut);
        return <i key={k} className={`${off ? "off" : ""} ${k === ticIdx ? "tic" : ""}`} />;
      })}
      {cut !== undefined && <span className="wincha-pin pop" style={{ left: `${(cut / n) * 100}%`, ["--i" as string]: i + 4 }} />}
    </span>
  );
}

/** true mientras el elemento está en pantalla (para el único movimiento ambiental). */
export function useEnVista<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((e) => setVisto(e.some((x) => x.isIntersecting)), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visto] as const;
}
