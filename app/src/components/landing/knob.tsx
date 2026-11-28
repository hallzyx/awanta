"use client";

import { useRef, useState } from "react";

/**
 * La perilla de reglas: disco tinta con indicador-cápsula lima (misma forma que un dedo).
 * `turn` en grados: −60 Tranquilo · 0 Equilibrado · 60 Estricto.
 */
export function Knob({
  className = "",
  turn = 0,
  onPick,
}: {
  className?: string;
  turn?: number;
  /** Si se pasa, la perilla se puede girar con el dedo o el mouse; recibe −60, 0 o 60. */
  onPick?: (turn: number) => void;
}) {
  const ticks = [
    { a: -60, d: "M19.6 48 L10.9 43" },
    { a: 0, d: "M75 16 L75 6" },
    { a: 60, d: "M130.4 48 L139.1 43" },
  ];
  const ref = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const last = useRef(turn);

  // Ángulo del puntero respecto al centro de la perilla (0° = arriba), limitado a ±60°.
  const angleOf = (e: React.PointerEvent) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return 0;
    const cx = box.left + (75 / 150) * box.width;
    const cy = box.top + (80 / 150) * box.height;
    const deg = (Math.atan2(e.clientX - cx, cy - e.clientY) * 180) / Math.PI;
    return Math.max(-60, Math.min(60, deg));
  };
  const nearest = (deg: number) => (deg < -30 ? -60 : deg > 30 ? 60 : 0);
  const follow = (e: React.PointerEvent) => {
    const deg = angleOf(e);
    setDrag(deg);
    const pick = nearest(deg);
    if (pick !== last.current) {
      last.current = pick;
      onPick?.(pick);
    }
  };
  const interactive = Boolean(onPick);

  return (
    <svg
      ref={ref}
      viewBox="0 0 150 150"
      className={`${className}${interactive ? " m-knob--drag" : ""}`}
      aria-hidden="true"
      focusable="false"
      data-dragging={drag !== null ? "true" : undefined}
      onPointerDown={
        interactive
          ? (e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              last.current = turn;
              follow(e);
            }
          : undefined
      }
      onPointerMove={interactive && drag !== null ? follow : undefined}
      onPointerUp={interactive ? () => setDrag(null) : undefined}
      onPointerCancel={interactive ? () => setDrag(null) : undefined}
    >
      <g stroke="var(--m-tinta)" strokeWidth="8" strokeLinecap="round">
        {ticks.map((t) => (
          <path key={t.a} d={t.d} opacity={t.a === turn ? 1 : 0.28} />
        ))}
      </g>
      <circle cx="75" cy="80" r="58" fill="var(--m-tinta)" />
      <g className="m-knob__turn" style={{ transform: `rotate(${drag ?? turn}deg)` }}>
        <rect x="67" y="30" width="16" height="44" rx="8" fill="var(--m-lima)" />
      </g>
    </svg>
  );
}

