// Íconos de la app: trazo 2 px redondeado, 24 × 24, heredan el color. La palma sale de
// landing/palm.tsx (mismo dibujo que el ícono y el wordmark).
import type { SVGProps } from "react";
import { PALM_SHAPES } from "@/components/landing/palm";

type P = SVGProps<SVGSVGElement> & { title?: string };

function Svg({ title, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Palma rellena (heredada del ícono de la marca). */
export function PalmIcon({ title, className, ...rest }: P) {
  return (
    <svg
      viewBox="-6 0 106 118"
      fill="currentColor"
      className={className}
      focusable="false"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
      {...rest}
    >
      {PALM_SHAPES}
    </svg>
  );
}

/** Palma de carga: los cuatro dedos se doblan por turnos. */
export function PalmLoader({ size = 40, label = "Cargando" }: { size?: number; label?: string }) {
  return (
    <span className="ma-palmload" role="status" aria-label={label}>
      <svg viewBox="-6 0 106 118" width={size} height={size * 1.11} fill="currentColor" aria-hidden="true" focusable="false">
        <rect className="f" x="22.5" y="14" width="15" height="52" rx="7.5" />
        <rect className="f f2" x="40.5" y="4" width="15" height="62" rx="7.5" />
        <rect className="f f3" x="58.5" y="10" width="15" height="56" rx="7.5" />
        <rect className="f f4" x="76.25" y="26" width="13.5" height="44" rx="6.75" />
        <rect x="22.5" y="46" width="68" height="70" rx="28" />
        <rect x="-7.5" y="-48" width="15" height="54" rx="7.5" transform="translate(32 96) rotate(-40)" />
      </svg>
    </span>
  );
}

export const ArrowDown = (p: P) => (
  <Svg {...p}>
    <path d="M12 4v15M6 13l6 6 6-6" />
  </Svg>
);
export const ArrowUp = (p: P) => (
  <Svg {...p}>
    <path d="M12 20V5M6 11l6-6 6 6" />
  </Svg>
);
export const Back = (p: P) => (
  <Svg {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
);
export const Close = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const Chevron = (p: P) => (
  <Svg {...p}>
    <path d="M9 5l7 7-7 7" />
  </Svg>
);
export const Check = (p: P) => (
  <Svg strokeWidth={3} {...p}>
    <path d="M5 12.5 10 17.5 19 7" />
  </Svg>
);
export const Copy = (p: P) => (
  <Svg {...p}>
    <rect x="8" y="8" width="12" height="12" rx="3" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </Svg>
);
export const External = (p: P) => (
  <Svg {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
  </Svg>
);
export const Info = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.01" />
  </Svg>
);
export const Alert = (p: P) => (
  <Svg {...p}>
    <path d="M12 3 2.5 20h19L12 3Z" />
    <path d="M12 10v4M12 17v.01" />
  </Svg>
);
export const Clock = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
);
export const Share = (p: P) => (
  <Svg {...p}>
    <path d="M12 15V3M7 8l5-5 5 5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
  </Svg>
);
export const Download = (p: P) => (
  <Svg {...p}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Svg>
);
export const Plus = (p: P) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
export const Telegram = (p: P) => (
  <Svg {...p}>
    <path d="M21 4 3 11l6 2 2 6 3-4 5 4 2-15Z" />
    <path d="m9 13 8-6" />
  </Svg>
);
export const Wallet = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="6" width="18" height="14" rx="3" />
    <path d="M16 13h2M3 10h18M7 6V5a2 2 0 0 1 2-2h8" />
  </Svg>
);
export const Help = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.01" />
  </Svg>
);
export const Soles = (p: P) => (
  <Svg {...p}>
    <path d="M4 8h13l-3-3M20 16H7l3 3" />
  </Svg>
);
export const Logout = (p: P) => (
  <Svg {...p}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10" />
  </Svg>
);
export const Person = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5" />
  </Svg>
);
export const Users = (p: P) => (
  <Svg {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 19c1-3.2 3.5-4.5 6.5-4.5s5.5 1.3 6.5 4.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.8.6 3 2 3.5 4.4" />
  </Svg>
);
export const Rescue = (p: P) => (
  <Svg {...p}>
    <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);
export const WifiOff = (p: P) => (
  <Svg {...p}>
    <path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.8M19 13a10 10 0 0 0-2.4-1.7M2 9.5a15 15 0 0 1 4.5-2.8M22 9.5A15 15 0 0 0 11 6M12 20v.01" />
  </Svg>
);
export const Qr = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" />
  </Svg>
);

/** Baúl: caja con tapa redondeada y la palma de cerradura. */
export const Chest = (p: P) => (
  <Svg {...p}>
    <path d="M4 10a8 8 0 0 1 16 0v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9Z" />
    <path d="M4 12h16M12 12v3" />
  </Svg>
);

/** Movimientos: una cuerda de quipu con nudos. */
export const Cord = (p: P) => (
  <Svg {...p}>
    <path d="M4 4v16M12 4v16M20 4v16" />
    <circle cx="4" cy="9" r="1.6" fill="currentColor" />
    <circle cx="12" cy="14" r="1.6" fill="currentColor" />
    <circle cx="20" cy="7" r="1.6" fill="currentColor" />
  </Svg>
);

/** Reglas: la perilla. */
export const KnobIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4M4 6.5 5.5 7.5M12 2.5v1.5M20 6.5l-1.5 1" />
  </Svg>
);
