// Display formatting (07-implementation-notes §0.6).
// Amounts use a thousands comma ("2,480.00"), matching the PRD. Dates follow the screen language.

const usdc2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usdc0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** "2,480.00" for a balance, or "1,500" for amounts and limits. */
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

/** "6:00 p. m." (es-PE) o "6:00 PM" (en-US). */
export function formatHora(date: Date, locale = "es-PE"): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12: true })
    .format(date)
    .replace(/\s/g, "\u00A0");
}

/** "Domingo 29 nov, 6:00 p. m." (hora exacta de salida). */
export function formatHoraSalida(date: Date, locale = "es-PE"): string {
  const dia = new Intl.DateTimeFormat(locale, { weekday: "long" }).format(date);
  const fecha = formatFechaCorta(date, locale);
  return `${capitalize(dia)} ${fecha}, ${formatHora(date, locale)}`;
}

/** "29 nov" */
export function formatFechaCorta(date: Date, locale = "es-PE"): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" })
    .format(date)
    .replace(".", "")
    .replace(/ /g, " ");
}

/** A receipt row, for example "Sat, Nov 28, 6:00 PM" in English. */
export function formatFechaHora(date: Date, locale = "es-PE"): string {
  const dia = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date).replace(".", "");
  return `${dia} ${formatFechaCorta(date, locale)}, ${formatHora(date, locale)}`;
}

export interface Remaining {
  /** Partes visibles: [["23","h"],["41","min"]] */
  parts: [string, string][];
  /** For screen readers: "23 hours and 41 minutes". */
  spoken: string;
  /** Texto compacto: "23 h 41 min" */
  short: string;
}

/**
 * Granularidad (03-components §4): ≥ 1 h → "h min"; ≥ 1 min → "min s"; < 1 min → "s".
 */
export function formatRemaining(ms: number, lang: "es" | "en" = "es"): Remaining {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const en = lang === "en";
  const y = en ? "and" : "y";
  let parts: [string, string][];
  let spoken: string;
  if (h > 0) {
    parts = [
      [String(h), "h"],
      [String(m).padStart(2, "0"), "min"],
    ];
    const uh = en ? (h === 1 ? "hour" : "hours") : h === 1 ? "hora" : "horas";
    const um = en ? (m === 1 ? "minute" : "minutes") : m === 1 ? "minuto" : "minutos";
    spoken = `${h} ${uh} ${y} ${m} ${um}`;
  } else if (m > 0) {
    parts = [
      [String(m), "min"],
      [String(s).padStart(2, "0"), "s"],
    ];
    const um = en ? (m === 1 ? "minute" : "minutes") : m === 1 ? "minuto" : "minutos";
    spoken = `${m} ${um} ${y} ${s} ${en ? "seconds" : "segundos"}`;
  } else {
    parts = [[String(s), "s"]];
    spoken = `${s} ${en ? (s === 1 ? "second" : "seconds") : s === 1 ? "segundo" : "segundos"}`;
  }
  return { parts, spoken, short: parts.map(([v, u]) => `${v} ${u}`).join(" ") };
}

/** When a withdrawal can leave, if it is within the week. */
export function formatSalida(date: Date, locale = "es-PE"): string {
  const dia = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date).replace(".", "");
  return `${dia} ${date.getDate()}, ${formatHora(date, locale)}`;
}

export function formatEsperaRegla(horas: number): string {
  return `${horas} h`;
}

/** Balance split so the cents can be painted lighter: { entero: "2,140", centavos: ".50" }. */
export function moneyParts(n: number): { entero: string; centavos: string } {
  const [entero, cent = "00"] = usdc2.format(n).split(".");
  return { entero, centavos: `.${cent}` };
}

/** "$1,500" o "$1,500.25": montos en frases. */
export function money(n: number): string {
  const r = Math.round(n * 100) / 100;
  return `$${Number.isInteger(r) ? usdc0.format(r) : usdc2.format(r)}`;
}

/** A wait a person can read: "60 s", "12 h", "3 days". */
export function formatEspera(seconds: number, lang: "es" | "en" = "es"): string {
  if (seconds < 120) return `${seconds} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  const h = seconds / 3600;
  if (h < 48) return `${Math.round(h)} h`;
  const d = Math.round(h / 24);
  return `${d} ${lang === "en" ? (d === 1 ? "day" : "days") : "días"}`;
}

/** "Hoy", "Ayer" o "29 nov": encabezados de la lista de movimientos. */
export function formatDia(date: Date, now = new Date(), locale = "es-PE"): string {
  const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((d0 - d1) / 86_400_000);
  const en = locale.startsWith("en");
  if (diff === 0) return en ? "Today" : "Hoy";
  if (diff === 1) return en ? "Yesterday" : "Ayer";
  return capitalize(formatFechaCorta(date, locale));
}

/** Parses what a person types ("1,500.5", "1500,50") into a number. NaN when it is not valid. */
export function parseMonto(raw: string): number {
  const s = raw.trim().replace(/\s/g, "");
  if (!s) return NaN;
  // A dot means commas are thousands separators. A comma alone is the decimal mark.
  const norm = s.includes(".") ? s.replace(/,/g, "") : s.replace(",", ".");
  if (!/^\d+(\.\d{0,6})?$/.test(norm)) return NaN;
  return Number(norm);
}
