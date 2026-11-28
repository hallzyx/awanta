// El arco-tapa (identidad «La Tapa», docs/design/identity/01-activos-distintivos.md).
// - <ArcoEspera>: la espera tiene forma propia. El arco se llena de lúcuma a medida que pasa
//   el tiempo (de la pierna izquierda a la derecha). Nunca un círculo ni una barra de carga.
// - <ArcoVentana>: la ventana-baúl de la landing, con correa y pestillo.
// Todo es decorativo (aria-hidden): el dato siempre va en texto al lado.

import type { CSSProperties, ReactNode } from "react";

const ARCO = "M22 176V136a128 128 0 0 1 256 0v40";

export function ArcoEspera({
  progreso,
  size = "lg",
  className = "",
  children,
}: {
  /** 0–1: cuánto de la espera ya pasó. */
  progreso: number;
  size?: "lg" | "sm";
  className?: string;
  /** Texto dentro del arco (el contador). */
  children?: ReactNode;
}) {
  const p = Math.min(1, Math.max(0, progreso));
  const lg = size === "lg";
  return (
    <div className={`relative mx-auto w-full ${lg ? "max-w-[320px]" : "max-w-[120px]"} ${className}`}>
      <svg viewBox="0 0 300 180" className="block w-full" aria-hidden="true" focusable="false">
        <path d={ARCO} fill="none" stroke="var(--aw-lucuma-suave)" strokeWidth={lg ? 30 : 40} />
        <path
          d={ARCO}
          fill="none"
          stroke="var(--aw-lucuma)"
          strokeWidth={lg ? 30 : 40}
          pathLength={100}
          strokeDasharray={`${Math.max(1.5, p * 100)} 200`}
          style={{ transition: "stroke-dasharray 1s linear" }}
        />
      </svg>
      {children && <div className="absolute inset-x-0 bottom-0 grid justify-items-center px-10 pb-1 text-center">{children}</div>}
    </div>
  );
}

export function ArcoVentana({
  children,
  className = "",
  correa = "68%",
  style,
}: {
  children?: ReactNode;
  className?: string;
  /** Altura de la correa (desde arriba). */
  correa?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`arco-ventana ${className}`} style={style}>
      <span aria-hidden="true" className="arco-correa" style={{ top: correa }} />
      <span aria-hidden="true" className="arco-pestillo" style={{ top: correa }} />
      {children}
    </div>
  );
}
