// Helpers de formato (07-implementation-notes §0.6).
// Montos con coma de miles ("2,480.00") como en el PRD. [Requiere confirmación: ¿estilo es-PE?]

const usdc2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usdc0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** "2,480.00" (saldo) o "1,500" (montos y límites). */
export function formatUSDC(n: number, opts: { decimals?: boolean } = {}): string {
  return opts.decimals ? usdc2.format(n) : usdc0.format(n);
}

/** Últimos 4 caracteres: lo que la persona reconoce. */
export function ult4(address: string): string {
  return address.slice(-4);
}

/** "9xQe…7Kq2" para el campo ya pegado. */
export function shortAddress(address: string): string {
  if (address.length <= 10) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function isSolanaAddress(value: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value.trim());
}

/** Iniciales para el avatar del destino ("Mi Binance" → "MB"). */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "6:00 p. m." */
export function formatHora(date: Date): string {
  return new Intl.DateTimeFormat("es-PE", { hour: "numeric", minute: "2-digit", hour12: true })
    .format(date)
    .replace(/ | /g, " ");
}

/** "Domingo 29 nov, 6:00 p. m." (hora exacta de salida). */
export function formatHoraSalida(date: Date): string {
  const dia = new Intl.DateTimeFormat("es-PE", { weekday: "long" }).format(date);
  const fecha = formatFechaCorta(date);
  return `${capitalize(dia)} ${fecha}, ${formatHora(date)}`;
}

/** "29 nov" */
export function formatFechaCorta(date: Date): string {
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short" })
    .format(date)
    .replace(".", "")
    .replace(/ /g, " ");
}

/** "sáb 28 nov, 6:00 p. m." (filas del recibo). */
export function formatFechaHora(date: Date): string {
  const dia = new Intl.DateTimeFormat("es-PE", { weekday: "short" }).format(date).replace(".", "");
  return `${dia} ${formatFechaCorta(date)}, ${formatHora(date)}`;
}

export interface Remaining {
  /** Partes visibles: [["23","h"],["41","min"]] */
  parts: [string, string][];
  /** Para lectores de pantalla: "23 horas y 41 minutos" */
  spoken: string;
  /** Texto compacto: "23 h 41 min" */
  short: string;
}

/**
 * Granularidad (03-components §4): ≥ 1 h → "h min"; ≥ 1 min → "min s"; < 1 min → "s".
 */
export function formatRemaining(ms: number): Remaining {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  let parts: [string, string][];
  let spoken: string;
  if (h > 0) {
    parts = [
      [String(h), "h"],
      [String(m).padStart(2, "0"), "min"],
    ];
    spoken = `${h} ${h === 1 ? "hora" : "horas"} y ${m} ${m === 1 ? "minuto" : "minutos"}`;
  } else if (m > 0) {
    parts = [
      [String(m), "min"],
      [String(s).padStart(2, "0"), "s"],
    ];
    spoken = `${m} ${m === 1 ? "minuto" : "minutos"} y ${s} segundos`;
  } else {
    parts = [[String(s), "s"]];
    spoken = `${s} ${s === 1 ? "segundo" : "segundos"}`;
  }
  return { parts, spoken, short: parts.map(([v, u]) => `${v} ${u}`).join(" ") };
}

export function formatEsperaRegla(horas: number): string {
  return `${horas} h`;
}
