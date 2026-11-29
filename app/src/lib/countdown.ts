// Scaled countdown for one withdrawal. Home, the withdrawal screen, and activity all use this.
//
// The program stores `wait_seconds` (60 seconds to 30 days). This web client creates vaults
// with 60 seconds so a full cycle can be watched, while the person picked a preset wait
// (Calm 12 h, Balanced 24 h, Strict 72 h). The digits start at the preset and reach 00:00:00
// at the same moment the program allows execute:
//
//   shown = presetSeconds × (chainSecondsLeft / chainWaitSeconds)
//
// If the on-chain wait already equals the preset, the factor is 1 and the clock is real time.

import type { Lang } from "@/i18n/config";
import { esperaPresetSegundos } from "./presets";
import type { PresetId } from "./types";

export interface ScaledWait {
  /** requested_at in ms, on the local clock already shifted to chain time. */
  inicio: number;
  /** executable_at in ms: from here the program allows execute. */
  fin: number;
  /** This withdrawal's real chain wait, in seconds: executable_at − requested_at. */
  esperaCadenaSeg: number;
  /** Wait shown on screen, in seconds: the owner's preset. */
  esperaMostradaSeg: number;
  /** shown / chain (≥ 1). 1 means the clock runs at real speed. */
  factor: number;
}

export interface ScaledTick {
  /** max(0, executable_at − now), in real milliseconds. */
  faltaCadenaMs: number;
  /** What the digits show, in preset milliseconds. */
  mostradoMs: number;
  /** Real progress from 0 to 1 (drives the cord). */
  avance: number;
  /** The chain already allows execute. */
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
  // Clamped to [0, wait]: a local clock running a bit fast never shows more than the preset.
  const faltaCadenaMs = Math.min(w.esperaCadenaSeg * 1000, Math.max(0, w.fin - now));
  const mostradoMs = w.esperaMostradaSeg * 1000 * (faltaCadenaMs / (w.esperaCadenaSeg * 1000));
  const avance = Math.min(1, Math.max(0, 1 - faltaCadenaMs / (w.esperaCadenaSeg * 1000)));
  return { faltaCadenaMs, mostradoMs, avance, listo: faltaCadenaMs === 0 };
}

/** `hh:mm:ss` with unbounded hours. Rounds up, so 00:00:00 appears only when the wait is over. */
export function relojText(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const p2 = (n: number) => String(n).padStart(2, "0");
  return `${p2(Math.floor(total / 3600))}:${p2(Math.floor((total % 3600) / 60))}:${p2(total % 60)}`;
}

/** A wait in words ("12 hours", "72 hours"), matching the rules dial. */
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

/** Short wait label: "24 h", "72 h", "1 min", "45 s". */
export function esperaCorta(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  return `${Math.round(seconds / 3600)} h`;
}

/** Static summary for screen readers. It is not announced every second. */
export function resumenEspera(w: ScaledWait, lang: Lang = "es"): string {
  const mostrada = esperaEnPalabras(w.esperaMostradaSeg, lang);
  if (lang === "en") return `Goes out in about ${mostrada}.`;
  return `Sale en unas ${mostrada}.`;
}
