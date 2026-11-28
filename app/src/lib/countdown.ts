// Cuenta regresiva ESCALADA de un retiro (un solo helper para Retiro, Inicio y Movimientos).
//
// El contrato guarda por baúl `wait_seconds` (60 s a 30 días). En Modo práctica la app crea los
// baúles con 60 s, pero la persona eligió un modo con su propia espera (Tranquilo 12 h,
// Equilibrado 24 h, Estricto 72 h). El contador arranca en la espera del modo y baja a la
// velocidad de la cadena, así que llega a 00:00:00 justo cuando el contrato deja enviar:
//
//   tiempoMostrado = esperaPresetSegundos × (segundosQueFaltanEnCadena / esperaOnChainSegundos)
//
// Si la espera on-chain ya es la del modo (baúl con espera real), el factor es 1.

import type { Lang } from "@/i18n/config";
import { esperaPresetSegundos } from "./presets";
import type { PresetId } from "./types";

export interface ScaledWait {
  /** requested_at (ms, en el reloj local ya ajustado al de la cadena). */
  inicio: number;
  /** executable_at (ms): desde aquí el contrato deja enviar. */
  fin: number;
  /** Espera real del retiro en la cadena (s): executable_at − requested_at. */
  esperaCadenaSeg: number;
  /** Espera que se muestra (s): la del modo de la dueña. */
  esperaMostradaSeg: number;
  /** esperaMostrada / esperaCadena (≥ 1). 1 = el reloj corre a velocidad normal. */
  factor: number;
}

export interface ScaledTick {
  /** max(0, executable_at − ahora), en ms reales. */
  faltaCadenaMs: number;
  /** Lo que muestra el contador (ms del modo). */
  mostradoMs: number;
  /** Avance real de 0 a 1 (para la cuerda). */
  avance: number;
  /** La cadena ya deja enviar. */
  listo: boolean;
}

export function scaledWait(
  r: { pedidoEl: string; saleEl: string; esperaCadenaSeg?: number },
  presetId: PresetId | "personal",
): ScaledWait {
  const inicio = new Date(r.pedidoEl).getTime();
  const fin = new Date(r.saleEl).getTime();
  const esperaCadenaSeg = Math.max(1, r.esperaCadenaSeg ?? Math.round((fin - inicio) / 1000));
  const esperaMostradaSeg = esperaPresetSegundos(presetId, esperaCadenaSeg);
  return { inicio, fin, esperaCadenaSeg, esperaMostradaSeg, factor: esperaMostradaSeg / esperaCadenaSeg };
}

export function scaledTick(w: ScaledWait, now: number): ScaledTick {
  // Acotado a [0, espera]: un reloj local algo adelantado a la cadena no muestra más que el modo.
  const faltaCadenaMs = Math.min(w.esperaCadenaSeg * 1000, Math.max(0, w.fin - now));
  const mostradoMs = w.esperaMostradaSeg * 1000 * (faltaCadenaMs / (w.esperaCadenaSeg * 1000));
  const avance = Math.min(1, Math.max(0, 1 - faltaCadenaMs / (w.esperaCadenaSeg * 1000)));
  return { faltaCadenaMs, mostradoMs, avance, listo: faltaCadenaMs === 0 };
}

/** «hh:mm:ss» del contador (horas sin tope de 24). Redondea hacia arriba: 00:00:00 solo al llegar. */
export function relojText(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const p2 = (n: number) => String(n).padStart(2, "0");
  return `${p2(Math.floor(total / 3600))}:${p2(Math.floor((total % 3600) / 60))}:${p2(total % 60)}`;
}

/** «1 minuto», «12 horas», «72 horas»: esperas en frases (en horas, como la perilla de reglas). */
export function esperaEnPalabras(seconds: number, lang: Lang = "es"): string {
  const en = lang === "en";
  if (seconds < 60) return `${seconds} ${en ? (seconds === 1 ? "second" : "seconds") : seconds === 1 ? "segundo" : "segundos"}`;
  if (seconds < 3600) {
    const m = Math.round(seconds / 60);
    return `${m} ${en ? (m === 1 ? "minute" : "minutes") : m === 1 ? "minuto" : "minutos"}`;
  }
  const h = Math.round(seconds / 3600);
  return `${h} ${en ? (h === 1 ? "hour" : "hours") : h === 1 ? "hora" : "horas"}`;
}

/** «24 h», «72 h», «1 min», «45 s»: esperas en títulos cortos. */
export function esperaCorta(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  return `${Math.round(seconds / 3600)} h`;
}

/** Línea de honestidad cuando el reloj va acelerado. null si corre a velocidad normal. */
export function avisoPractica(w: Pick<ScaledWait, "factor" | "esperaMostradaSeg" | "esperaCadenaSeg">, lang: Lang = "es"): string | null {
  if (w.factor <= 1) return null;
  const corta = esperaCorta(w.esperaMostradaSeg);
  const real = esperaEnPalabras(w.esperaCadenaSeg, lang);
  return lang === "en"
    ? `Practice mode: the clock runs fast and ${corta} pass in ${real}.`
    : `Modo práctica: el reloj va acelerado y ${corta} pasan en ${real}.`;
}

/** Resumen estático para lectores de pantalla (no se lee cada segundo). */
export function resumenEspera(w: ScaledWait, lang: Lang = "es"): string {
  const mostrada = esperaEnPalabras(w.esperaMostradaSeg, lang);
  const real = esperaEnPalabras(w.esperaCadenaSeg, lang);
  if (lang === "en") {
    const base = `Goes out in about ${mostrada}`;
    return w.factor > 1 ? `${base}; in practice it passes in ${real}.` : `${base}.`;
  }
  const base = `Sale en unas ${mostrada}`;
  return w.factor > 1 ? `${base}; en práctica pasa en ${real}.` : `${base}.`;
}
