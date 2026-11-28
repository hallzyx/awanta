import type { PresetId } from "@/lib/types";
import type { Lang } from "../config";
import { en } from "./en";
import { es, type AppDict } from "./es";

export type { AppDict };

const DICTS: Record<Lang, AppDict> = { es, en };

/** Diccionario de la app. La misma forma en los dos idiomas. */
export function appDict(lang: Lang): AppDict {
  return DICTS[lang];
}

/** Nombre y frase del modo, en el idioma de la pantalla. Los montos siguen en `PRESETS`. */
export function presetNombre(t: AppDict, id: PresetId | "personal"): string {
  return id === "personal" ? t.presets.personal : t.presets[id].nombre;
}
