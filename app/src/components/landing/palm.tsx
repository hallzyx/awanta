// La palma de La Mano (docs/design/propuestas/svg/03-mano-icono.svg): cuatro dedos-cápsula,
// la palma y el pulgar inclinado. Geometría en un lienzo de 100 × 118.

export const PALM_SHAPES = (
  <>
    <rect x="22.5" y="14" width="15" height="52" rx="7.5" />
    <rect x="40.5" y="4" width="15" height="62" rx="7.5" />
    <rect x="58.5" y="10" width="15" height="56" rx="7.5" />
    <rect x="76.25" y="26" width="13.5" height="44" rx="6.75" />
    <rect x="22.5" y="46" width="68" height="70" rx="28" />
    <rect x="-7.5" y="-48" width="15" height="54" rx="7.5" transform="translate(32 96) rotate(-40)" />
  </>
);

/** Palma decorativa. Hereda el color con `currentColor`. */
export function Palm({ className = "", label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="-6 0 106 118"
      className={className}
      fill="currentColor"
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {PALM_SHAPES}
    </svg>
  );
}

/** Ícono de app: palma nube sobre azul, con la luz lima. */
export function AppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="115.2" fill="var(--m-azul)" />
      <g fill="var(--m-nube)" transform="translate(140 92) scale(2.75)">
        {PALM_SHAPES}
      </g>
      <circle cx="410" cy="400" r="30" fill="var(--m-lima)" />
    </svg>
  );
}

// La perilla vive en knob.tsx (componente de cliente: se puede girar con el dedo o el mouse).
export { Knob } from "./knob";

/**
 * Cuerda de quipu: una línea fina y un nudo abierto que marca el avance de una espera.
 * `at` es el avance (0–1). `tied`: el nudo se cierra en lima (se frenó). HTML y no SVG
 * para que el nudo no se deforme al estirar la cuerda.
 */
export function Cord({
  at = 0.32,
  tone = "on-azul",
  tied = false,
  className = "",
}: {
  at?: number;
  tone?: "on-azul" | "on-nube";
  tied?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`m-cord m-cord--${tone} ${tied ? "is-tied" : ""} ${className}`}
      style={{ ["--at" as string]: String(at) }}
      aria-hidden="true"
    >
      <span className="m-cord__done" />
      <span className="m-cord__knot" />
    </span>
  );
}
