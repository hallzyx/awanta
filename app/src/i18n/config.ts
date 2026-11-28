// Idiomas de Awanta (docs/design/propuestas/12-i18n.md). Sin dependencias: lo usan la proxy
// (src/proxy.ts), los layouts del servidor y los componentes de cliente.

export const LOCALES = ["es", "en"] as const;
export type Lang = (typeof LOCALES)[number];

/** Idioma de las URL sin prefijo (`/`, `/app/...`) cuando no hay ninguna preferencia. */
export const DEFAULT_LANG: Lang = "es";

/** Cookie con la elección manual (selector ES | EN). Tiene prioridad sobre Accept-Language. */
export const LANG_COOKIE = "awanta-lang";
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Parámetro que fija el idioma desde un enlace (funciona sin JavaScript): `?lang=en`. */
export const LANG_PARAM = "lang";

/** Cabecera interna que la proxy pasa a la app con el idioma ya decidido. */
export const LANG_HEADER = "x-awanta-lang";

/** `<html lang>`, Intl y Open Graph por idioma. */
export const LOCALE_INFO: Record<Lang, { html: string; intl: string; og: string; name: string; short: string }> = {
  es: { html: "es-PE", intl: "es-PE", og: "es_PE", name: "Español", short: "ES" },
  en: { html: "en-US", intl: "en-US", og: "en_US", name: "English", short: "EN" },
};

export function isLang(v: unknown): v is Lang {
  return v === "es" || v === "en";
}

/**
 * Accept-Language → idioma. Recorre las preferencias por calidad (q) y se queda con la primera
 * que soportamos: cualquier `es*` → español; `en*` → inglés. Si ninguna es español ni inglés
 * (p. ej. `fr-FR,fr`), inglés. Sin cabecera (bots, curl) devuelve `null`: la URL decide.
 */
export function negotiate(header: string | null | undefined): Lang | null {
  if (!header || !header.trim()) return null;
  const prefs = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const quality = q ? Number(q.slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), q: Number.isFinite(quality) ? quality : 0, i };
    })
    .filter((p) => p.tag && p.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const p of prefs) {
    if (p.tag === "es" || p.tag.startsWith("es-")) return "es";
    if (p.tag === "en" || p.tag.startsWith("en-")) return "en";
  }
  return prefs.length ? "en" : null;
}

/** Ruta de la landing para un idioma: español sin prefijo, inglés en /en. */
export function landingPath(lang: Lang, hash = ""): string {
  return (lang === "es" ? "/" : "/en") + hash;
}

/**
 * Enlace del selector: la misma página en el otro idioma, con `?lang=` para que la proxy guarde
 * la elección en la cookie y redirija a la URL limpia. Conserva el resto de la query.
 */
export function switchHref(target: Lang, pathname: string, search = ""): string {
  let path = pathname || "/";
  // La landing cambia de URL (/ ↔ /en); la app usa las mismas rutas en los dos idiomas.
  if (path === "/" || path === "/en" || path === "/es") path = landingPath(target);
  else if (path.startsWith("/en/")) path = path.slice(3);
  const params = new URLSearchParams(search);
  params.set(LANG_PARAM, target);
  return `${path}?${params.toString()}`;
}
