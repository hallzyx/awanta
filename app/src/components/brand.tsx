// Símbolo y logo de Awanta · identidad «La Tapa» (docs/design/identity/01-activos-distintivos.md §2.1).
// El símbolo es el frente de un baúl: el arco-tapa café, la correa lúcuma y el pestillo con
// su ojo de cerradura. Se lee a 16 px. El wordmark es «awanta» en Fraunces 800 (SOFT 100),
// en minúscula: es un verbo dicho en la calle, no una institución.

const TONOS = {
  cafe: { cuerpo: "#2A1C14", correa: "#F2A65A" },
  lucuma: { cuerpo: "#F2A65A", correa: "#2A1C14" },
} as const;

export function AwantaSymbol({
  size = 32,
  title,
  tone = "cafe",
}: {
  size?: number;
  title?: string;
  tone?: keyof typeof TONOS;
  /** Compatibilidad: ya no se usa (el símbolo no tiene hueco). */
  ventana?: string;
}) {
  const c = TONOS[tone];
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
      <path d="M6 58V30a26 26 0 0 1 52 0v28z" fill={c.cuerpo} />
      <rect x="6" y="33" width="52" height="5" fill={c.correa} />
      <path d="M26 30h12v12a6 6 0 0 1-12 0z" fill={c.cuerpo} stroke={c.correa} strokeWidth="3" />
      <path d="M32 34.5v4" stroke={c.correa} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Logo horizontal: símbolo + «awanta» (Fraunces 800, SOFT 100, minúsculas). */
export function AwantaLogo({ size = 32, mono = false }: { size?: number; mono?: boolean; ventana?: string }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Awanta" role="img">
      {mono ? <MonoSymbol size={size} /> : <AwantaSymbol size={size} />}
      <span aria-hidden="true" className="wordmark" style={{ fontSize: size * 0.82, lineHeight: 1 }}>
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
        d="M6 58V30a26 26 0 0 1 52 0v28zM6 33v5h20v-5zM38 33v5h20v-5zM29 33h6v7a3 3 0 0 1-6 0z"
      />
    </svg>
  );
}
