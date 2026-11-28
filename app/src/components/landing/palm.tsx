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

/**
 * La perilla de reglas: disco tinta con indicador-cápsula lima (misma forma que un dedo).
 * `turn` en grados: −60 Tranquilo · 0 Equilibrado · 60 Estricto.
 */
export function Knob({ className = "", turn = 0 }: { className?: string; turn?: number }) {
  const ticks = [
    { a: -60, d: "M19.6 48 L10.9 43" },
    { a: 0, d: "M75 16 L75 6" },
    { a: 60, d: "M130.4 48 L139.1 43" },
  ];
  return (
    <svg viewBox="0 0 150 150" className={className} aria-hidden="true" focusable="false">
      <g stroke="var(--m-tinta)" strokeWidth="8" strokeLinecap="round">
        {ticks.map((t) => (
          <path key={t.a} d={t.d} opacity={t.a === turn ? 1 : 0.28} />
        ))}
      </g>
      <circle cx="75" cy="80" r="58" fill="var(--m-tinta)" />
      <g className="m-knob__turn" style={{ transform: `rotate(${turn}deg)` }}>
        <rect x="67" y="30" width="16" height="44" rx="8" fill="var(--m-lima)" />
      </g>
    </svg>
  );
}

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
