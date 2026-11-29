import type { Lang } from "./config";
import type { AppDict } from "./app";

/** Stored name for "the wallet you signed in with". It is a storage key, not screen copy. */
export const WALLET_DESTINO = "Tu billetera";

/** Shows that stored wallet label in the current language. Any name the person typed is left as-is. */
export function nombreVisible(nombre: string, tuBilletera: string): string {
  return nombre === WALLET_DESTINO ? tuBilletera : nombre;
}

/**
 * Movement details are written in Spanish by the chain client and stored that way.
 * English replaces only the known phrases. Anything else, including a typed name, is shown unchanged.
 */
export function detalleVisible(detalle: string, t: AppDict, lang: Lang): string {
  if (lang === "es") return detalle;
  return detalle
    .replace(/al toque por día: \$([0-9.]+)/gi, (_, n: string) => t.movs.alToque(`$${n}`))
    .replace(/espera: (\d+) s/gi, (_, n: string) => t.movs.esperaSeg(n))
    .replace(/nueva cuenta de rescate/gi, t.movs.nuevaRescate)
    .replace(/nueva persona de confianza/gi, t.movs.nuevaConfianza)
    .replace(/quitar persona de confianza/gi, t.movs.quitarConfianza);
}
