// Comprobante de Awanta · identidad «La Tapa» (docs/design/identity/01-activos-distintivos.md).
// Lo comparten P6 (recibo real del baúl) y la sección «Lo que queda escrito» de la landing.
// Cabecera en arco lúcuma (la tapa del baúl), papel blanco con borde dentado, reglas
// discontinuas y el sello FRENADO en café: frenar es algo que tú haces, no un estado rojo.

import { AwantaSymbol } from "./brand";

export function Recibo({
  encabezado,
  meta,
  children,
  className = "",
  as: Tag = "article",
  labelledBy,
}: {
  /** Segunda línea del encabezado, bajo «AWANTA». */
  encabezado: string;
  /** Línea de metadatos [izquierda, derecha], p. ej. código y fecha. */
  meta?: [React.ReactNode, React.ReactNode];
  children: React.ReactNode;
  className?: string;
  as?: "article" | "div";
  labelledBy?: string;
}) {
  return (
    <div className={`recibo-wrap ${className}`}>
      <Tag
        className="recibo px-5 pb-9 sm:px-8"
        style={{ borderRadius: "50% 50% 0 0 / 72px 72px 0 0" }}
        aria-labelledby={labelledBy}
      >
        <header className="tapa -mx-5 px-5 pb-5 pt-9 text-center text-[14px] font-bold sm:-mx-8">
          <p className="flex items-center justify-center gap-2 text-tinta-900">
            <AwantaSymbol size={30} />
            <span className="wordmark text-[26px] leading-none">awanta</span>
          </p>
          <p className="mt-1">{encabezado}</p>
        </header>
        {meta && (
          <>
            <div className="h-4" />
            <div className="flex justify-between gap-3 font-recibo text-[13px] tracking-[0.04em] text-recibo-gris">
              <span>{meta[0]}</span>
              <span className="text-right">{meta[1]}</span>
            </div>
          </>
        )}
        <hr className="recibo-regla my-4" />
        {children}
      </Tag>
    </div>
  );
}

/**
 * Sello de jebe: «FRENADO · 11:43 P. M. · POR CAMILA». Va en su propio espacio del recibo
 * (no tapa montos ni filas). Decorativo: la misma información está en las filas.
 */
export function Sello({ hora, quien, cae = true }: { hora: string; quien: string; cae?: boolean }) {
  return (
    <div aria-hidden="true" className={`sello mx-auto my-4 w-fit ${cae ? "sello-cae" : ""}`}>
      <div className="text-[34px] tracking-[0.05em] sm:text-[40px]">FRENADO</div>
      <div className="whitespace-nowrap text-[12px] tracking-[0.06em] sm:text-[13px]">
        {hora} · POR {quien}
      </div>
    </div>
  );
}

export function ReciboRegla({ doble = false, className = "" }: { doble?: boolean; className?: string }) {
  return <hr className={`${doble ? "recibo-regla-doble" : "recibo-regla"} my-4 ${className}`} />;
}

/** Partida del comprobante: etiqueta ······ valor. Dentro de un <dl> usa as="div" (dt/dd). */
export function ReciboFila({
  label,
  value,
  tono,
  as: Tag = "li",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  tono?: "espera" | "nunca";
  as?: "li" | "div";
}) {
  const valueCls =
    tono === "espera"
      ? "bg-espera-100 px-1.5 text-espera-txt"
      : tono === "nunca"
        ? "bg-tinta-900 px-2 text-papel"
        : "";
  const L = Tag === "div" ? "dt" : "span";
  const V = Tag === "div" ? "dd" : "span";
  return (
    <Tag className="flex flex-wrap items-baseline gap-x-2 py-1 font-recibo text-[15px] sm:flex-nowrap sm:text-[16px]">
      <L className="text-tinta-900">{label}</L>
      <span className="recibo-puntos hidden sm:block" aria-hidden="true" />
      <V className={`ml-auto text-right font-bold ${valueCls}`}>{value}</V>
    </Tag>
  );
}

/** Total con doble raya: «LO PEOR QUE PUEDE PASAR HOY ····· 30.00 USDC». */
export function ReciboTotal({ label, monto, unidad = "USDC", grande = true }: { label: string; monto: string; unidad?: string; grande?: boolean }) {
  return (
    <>
      <hr className="recibo-regla-doble mb-3 mt-4" />
      <div className="flex items-baseline justify-between gap-3 font-recibo">
        <span className="max-w-[20ch] text-[14px] font-bold leading-snug tracking-[0.04em] sm:text-[15px]">{label}</span>
        <span className={`num whitespace-nowrap font-bold tracking-[-0.03em] ${grande ? "text-[38px] sm:text-[46px]" : "text-[24px]"} leading-none`}>
          {monto}
          <small className="ml-1.5 text-[15px] tracking-normal">{unidad}</small>
        </span>
      </div>
      <hr className="recibo-regla-doble mb-4 mt-3" />
    </>
  );
}

export function ReciboBarras({ className = "" }: { className?: string }) {
  return <div className={`recibo-barras mx-auto mt-4 w-[70%] ${className}`} aria-hidden="true" />;
}

/** «Lo frenó: Tú (Camila)» → «CAMILA»; «Rosa (persona de confianza)» → «ROSA». */
export function quienSello(quien?: string): string {
  if (!quien) return "TI";
  const dentro = quien.match(/\(([^)]+)\)/)?.[1];
  const base = /^t[úu](\s|$)/i.test(quien) && dentro ? dentro : quien.split(" (")[0];
  return base.toUpperCase();
}
