// Logo y símbolo de Awanta (docs/design/logo): el baúl con el reloj de arena en el broche.
// Rediseño v2: el wordmark pasa de Fraunces a Bricolage Grotesque 800 y el símbolo se usa
// en tinta (calma queda disponible). Inline para que herede la fuente cargada con next/font.

const TONOS = {
  tinta: { cuerpo: "#111413", ventana: "#F6F5F1" },
  calma: { cuerpo: "#1F5C55", ventana: "#FAF6EF" },
} as const;

export function AwantaSymbol({
  size = 32,
  title,
  tone = "tinta",
  ventana,
}: {
  size?: number;
  title?: string;
  tone?: keyof typeof TONOS;
  /** Color del hueco del broche (el fondo sobre el que va). */
  ventana?: string;
}) {
  const c = TONOS[tone];
  const v = ventana ?? c.ventana;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path d="M10 28V24C10 15 19.5 10 32 10S54 15 54 24V28Z" fill={c.cuerpo} />
      <rect x="10" y="31" width="44" height="23" rx="5" fill={c.cuerpo} />
      <rect x="24.5" y="22" width="15" height="20" rx="4.5" fill={v} />
      <path d="M28.5 25.5h7L32 31.5Z" fill={c.cuerpo} opacity=".35" />
      <path d="M32 32.5l3.5 6h-7Z" fill="#D9A03F" />
      <path d="M28 25h8M28 39h8" stroke={c.cuerpo} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Logo horizontal: símbolo + «awanta» (Bricolage Grotesque 800, minúsculas). */
export function AwantaLogo({ size = 32, mono = false, ventana }: { size?: number; mono?: boolean; ventana?: string }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Awanta" role="img">
      {mono ? <MonoSymbol size={size} /> : <AwantaSymbol size={size} ventana={ventana} />}
      <span aria-hidden="true" className="wordmark" style={{ fontSize: size * 0.74, lineHeight: 1 }}>
        awanta
      </span>
    </span>
  );
}

function MonoSymbol({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M10 28V24C10 15 19.5 10 32 10S54 15 54 24V28H39.5V26.5A4.5 4.5 0 0 0 35 22H29A4.5 4.5 0 0 0 24.5 26.5V28ZM10 36A5 5 0 0 1 15 31H24.5V37.5A4.5 4.5 0 0 0 29 42H35A4.5 4.5 0 0 0 39.5 37.5V31H49A5 5 0 0 1 54 36V49A5 5 0 0 1 49 54H15A5 5 0 0 1 10 49Z"
      />
      <path d="M32 32.5l3.5 6h-7Z" />
      <path d="M28 25h8M28 39h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Reloj de arena animado (CSS puro): la arena cae y el reloj gira.
 * Con prefers-reduced-motion queda quieto a mitad de camino.
 */
export function Hourglass({ size = 96, duration = 6 }: { size?: number; duration?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      style={{ ["--sand-dur" as string]: `${duration}s` }}
    >
      <g className="hourglass-turn">
        <path d="M18 8h28M18 56h28" stroke="#1F5C55" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M21 10c0 12 10 14 10 22S21 42 21 54h22c0-12-10-14-10-22s10-10 10-22Z"
          fill="#FFFFFF"
          stroke="#1F5C55"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* arena de arriba */}
        <g className="sand-top">
          <path d="M24.5 14h15c-1 6-5.5 9-7.5 13-2-4-6.5-7-7.5-13Z" fill="#D9A03F" />
        </g>
        {/* chorrito */}
        <rect className="sand-stream" x="31.25" y="28" width="1.5" height="22" rx=".75" fill="#D9A03F" />
        {/* arena de abajo */}
        <g className="sand-bottom">
          <path d="M23.5 51.5c1.5-6 5.5-9 8.5-10.5 3 1.5 7 4.5 8.5 10.5Z" fill="#D9A03F" />
        </g>
      </g>
    </svg>
  );
}
