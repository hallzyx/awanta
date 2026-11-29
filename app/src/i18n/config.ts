// Languages (docs/design/propuestas/12-i18n.md). No dependencies: the proxy (src/proxy.ts),
// server layouts, and client components all import this.

export const LOCALES = ["es", "en"] as const;
export type Lang = (typeof LOCALES)[number];

/** Language of unprefixed URLs (`/`, `/app/...`) when the visitor has expressed no preference. */
export const DEFAULT_LANG: Lang = "es";

/** Cookie set by the ES | EN control. It wins over Accept-Language. */
export const LANG_COOKIE = "awanta-lang";
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Query param that sets the language from a link, without JavaScript: `?lang=en`. */
export const LANG_PARAM = "lang";

/** Internal header the proxy sets once the language is decided. Server components read this. */
export const LANG_HEADER = "x-awanta-lang";

/** `<html lang>`, Intl locale, and Open Graph locale per language. */
export const LOCALE_INFO: Record<Lang, { html: string; intl: string; og: string; name: string; short: string }> = {
  es: { html: "es-PE", intl: "es-PE", og: "es_PE", name: "Español", short: "ES" },
  en: { html: "en-US", intl: "en-US", og: "en_US", name: "English", short: "EN" },
};

export function isLang(v: unknown): v is Lang {
  return v === "es" || v === "en";
}

/**
 * Accept-Language → language. Walks preferences by quality (q) and keeps the first one we
 * support: any `es*` is Spanish, any `en*` is English. If none is either (for example
 * `fr-FR,fr`), English. No header (bots, curl) returns null and the URL decides.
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

/** Landing path for a language: Spanish has no prefix, English is /en. */
export function landingPath(lang: Lang, hash = ""): string {
  return (lang === "es" ? "/" : "/en") + hash;
}

/**
 * Language-switch link: the same page in the other language, with `?lang=` so the proxy
 * stores the choice and redirects to the clean URL. The rest of the query is kept.
 */
export function switchHref(target: Lang, pathname: string, search = ""): string {
  let path = pathname || "/";
  // The landing changes URL (/ ↔ /en). The app uses the same routes in both languages.
  if (path === "/" || path === "/en" || path === "/es") path = landingPath(target);
  else if (path.startsWith("/en/")) path = path.slice(3);
  const params = new URLSearchParams(search);
  params.set(LANG_PARAM, target);
  return `${path}?${params.toString()}`;
}
