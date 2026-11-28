import type { Lang } from "./config";
import type { AppDict } from "./app";

/** Nombre que el cliente guarda para «la billetera con la que entraste». No es copy de pantalla. */
export const WALLET_DESTINO = "Tu billetera";

/** Muestra ese destino en el idioma actual. Cualquier otro nombre (el que puso la persona) se deja igual. */
export function nombreVisible(nombre: string, tuBilletera: string): string {
  return nombre === WALLET_DESTINO ? tuBilletera : nombre;
}

/**
 * Los movimientos guardan el detalle en español (lo escribe el cliente de la cadena).
 * En inglés se traducen solo las frases conocidas; el resto se muestra tal cual.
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
