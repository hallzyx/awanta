import type { Preset, PresetId } from "./types";

/** Chain wait this client writes on create_vault. 60 s is the program minimum, so a demo can finish. The screen still shows the preset hours; see countdown.ts. */
export const PRACTICE_WAIT_SECONDS = 60;
/** Daily-limit window: 24 h from window_start, not midnight. Matches the program. */
export const DAY_SECONDS = 24 * 60 * 60;

// PRD §8.2. The landing uses these same amounts.
export const PRESETS: Record<PresetId, Preset> = {
  tranquilo: {
    id: "tranquilo",
    nombre: "Tranquilo",
    limiteDiario: 100,
    esperaHoras: 12,
    giro: -60,
    frase: "Más al toque, menos espera. Para el día a día.",
  },
  equilibrado: {
    id: "equilibrado",
    nombre: "Equilibrado",
    limiteDiario: 30,
    esperaHoras: 24,
    giro: 0,
    frase: "Lo justo para tus gastos; lo demás espera un día.",
    recomendado: true,
  },
  estricto: {
    id: "estricto",
    nombre: "Estricto",
    limiteDiario: 10,
    esperaHoras: 72,
    giro: 60,
    frase: "Casi todo espera. Para ahorros que no tocas.",
  },
};

export const PRESET_ORDER: PresetId[] = ["tranquilo", "equilibrado", "estricto"];

/** Preset matching an on-chain daily limit, or "personal" when the limit matches none. */
export function presetFromLimit(limit: number): PresetId | "personal" {
  const found = PRESET_ORDER.find((id) => Math.abs(PRESETS[id].limiteDiario - limit) < 0.005);
  return found ?? "personal";
}

/**
 * Seconds to display for a withdrawal: the owner's preset, never shorter than the vault's
 * real chain wait. A limit that matches no preset ("personal") shows the chain wait as-is.
 * Vaults this client creates wait 60 s on chain; the preset hours are the representation.
 */
export function esperaPresetSegundos(presetId: PresetId | "personal", esperaCadenaSeg: number): number {
  if (presetId === "personal") return esperaCadenaSeg;
  return Math.max(esperaCadenaSeg, PRESETS[presetId].esperaHoras * 3600);
}

/** Strictness order. A higher index is stricter (lower limit, longer preset wait). */
export function strictness(id: PresetId): number {
  return PRESET_ORDER.indexOf(id);
}
