import type { Lang } from "../config";
import { en } from "./en";
import { es, type LandingDict } from "./es";

export { REPO_URL, type LandingDict } from "./es";

const DICTS: Record<Lang, LandingDict> = { es, en };

/** Diccionario de la landing. Solo en componentes de servidor: no entra al JS del cliente. */
export function landingDict(lang: Lang): LandingDict {
  return DICTS[lang];
}
