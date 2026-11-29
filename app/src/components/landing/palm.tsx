// The La Mano palm (docs/design/propuestas/svg/03-mano-icono.svg): four capsule fingers,
// the palm, and a tilted thumb. Geometry on a 100 × 118 canvas.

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

// The dial lives in knob.tsx (a client component: it can be turned with a finger or the mouse).
export { Knob } from "./knob";

/**
 * Quipu cord: a thin line and an open knot marking how far a wait has gone.
 * `at` is the progress (0–1). `tied`: the knot closes in lime (it was stopped). HTML, not SVG,
 * so the knot does not distort when the cord stretches.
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
