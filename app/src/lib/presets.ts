import type { Preset, PresetId } from "./types";

/** En Modo práctica toda espera dura 60 s (el mínimo que acepta el programa) para verla funcionar. */
export const PRACTICE_WAIT_SECONDS = 60;
/** Ventana del límite diario (24 h desde que empezó, no a medianoche). */
export const DAY_SECONDS = 24 * 60 * 60;

// PRD §8.2. Los valores son los mismos que usa la landing.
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

/** El preset que corresponde a un límite guardado on-chain, o «personal» si no calza. */
export function presetFromLimit(limit: number): PresetId | "personal" {
  const found = PRESET_ORDER.find((id) => Math.abs(PRESETS[id].limiteDiario - limit) < 0.005);
  return found ?? "personal";
}

/**
 * Espera que se muestra para un retiro (s): la del preset de la dueña. Nunca menor que la espera
 * real del baúl en la cadena. Con reglas «personal» (no calzan con un preset) se usa la real.
 * En Modo práctica la cadena espera 60 s y la cuenta del preset es una representación.
 */
export function esperaPresetSegundos(presetId: PresetId | "personal", esperaCadenaSeg: number): number {
  if (presetId === "personal") return esperaCadenaSeg;
  return Math.max(esperaCadenaSeg, PRESETS[presetId].esperaHoras * 3600);
}

/** Orden de dureza: más estricto = número mayor. */
export function strictness(id: PresetId): number {
  return PRESET_ORDER.indexOf(id);
}
