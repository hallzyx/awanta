// Íconos lineales redondeados (sin emojis en la UI). Decorativos por defecto: aria-hidden.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 24, ...rest }: P) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
    ...rest,
  };
}

// El baúl (arco + correa + pestillo): reemplaza al candado
export const IconLock = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20.5V11a8 8 0 0 1 16 0v9.5z" />
    <path d="M4 12.5h16M10.5 11h3v3.5a1.5 1.5 0 0 1-3 0z" />
  </svg>
);
export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
// La espera: el arco que se va llenando (identidad «La Tapa»; nunca reloj de arena)
export const IconHourglass = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20v-8a8 8 0 0 1 16 0v8" />
    <path d="M4 20v-8a8 8 0 0 1 4.2-7" strokeWidth={4.2} />
    <circle cx="8.6" cy="5.2" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);
export const IconUser = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);
// Seguridad: arco con la palma «¡espera!» dentro
export const IconShield = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 21V11a8 8 0 0 1 16 0v10z" />
    <path d="M10 16.5v-4.5m2 4.5V10.5m2 6V12" />
  </svg>
);
export const IconIn = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />
  </svg>
);
export const IconOut = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 20V8M6 14l6-6 6 6M5 4h14" />
  </svg>
);
export const IconSwap = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 8h13l-3-3M20 16H7l3 3" />
  </svg>
);
export const IconBack = (p: P) => (
  <svg {...base({ strokeWidth: 2.2, ...p })}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const IconChevron = (p: P) => (
  <svg {...base({ strokeWidth: 2.2, ...p })}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);
export const IconInfo = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 7.5v.5" />
  </svg>
);
export const IconHand = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7-2.7 0-4.3-1.3-5.6-3.4L3.2 15a1.6 1.6 0 0 1 2.6-1.8L8 15.5" />
  </svg>
);
export const IconCopy = (p: P) => (
  <svg {...base(p)}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
  </svg>
);
export const IconShare = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3v12M7 8l5-5 5 5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
  </svg>
);
export const IconExternal = (p: P) => (
  <svg {...base(p)}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
  </svg>
);
export const IconCode = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" />
  </svg>
);
export const IconBook = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20" />
  </svg>
);
export const IconReceipt = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />
  </svg>
);
export const IconBell = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4" />
  </svg>
);
export const IconPhone = (p: P) => (
  <svg {...base(p)}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
  </svg>
);
export const IconX = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
// --- Barra inferior de la app (iconos de pestaña, 24 px) ---
// Inicio = tu baúl: el arco-tapa
export const IconHome = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 20V11.5a7.5 7.5 0 0 1 15 0V20z" />
    <path d="M4.5 13h15" />
  </svg>
);
export const IconList = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
  </svg>
);
export const IconDots = (p: P) => (
  <svg {...base(p)}>
    <circle cx="5.5" cy="12" r="1.4" fill="currentColor" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    <circle cx="18.5" cy="12" r="1.4" fill="currentColor" />
  </svg>
);
export const IconQuestion = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01" />
  </svg>
);
export const IconMinus = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 12h12" />
  </svg>
);
