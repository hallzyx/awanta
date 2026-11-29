// Borrador del alta del baúl: se guarda en cada paso para volver sin perder datos y para
// «guardar y seguir después». Solo nombres, preset y direcciones públicas; nunca llaves.
import { useSyncExternalStore } from "react";
import type { NamedAccount, PresetId } from "@/lib/types";

export interface Draft {
  step: number;
  nombre: string;
  presetId: PresetId;
  rescate: NamedAccount;
  conConfianza: boolean | null;
  confianza: NamedAccount;
  telegram: boolean;
}

const KEY = "awanta:borrador:v1";
const subs = new Set<() => void>();

export const EMPTY_DRAFT: Draft = {
  step: 1,
  nombre: "",
  presetId: "equilibrado",
  rescate: { nombre: "", direccion: "" },
  conConfianza: null,
  confianza: { nombre: "", direccion: "" },
  telegram: false,
};

export function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...EMPTY_DRAFT, ...(JSON.parse(raw) as Partial<Draft>) } : null;
  } catch {
    return null;
  }
}

export function saveDraft(d: Draft) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(d));
  } catch {}
  subs.forEach((f) => f());
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
  subs.forEach((f) => f());
}

function hasDraftNow(): boolean {
  try {
    return Boolean(window.localStorage.getItem(KEY));
  } catch {
    return false;
  }
}

/** ¿Hay un alta a medias? (seguro para hidratar: false en el servidor). */
export function useHasDraft(): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    hasDraftNow,
    () => false,
  );
}
