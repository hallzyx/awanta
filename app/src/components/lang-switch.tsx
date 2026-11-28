import { LOCALES, LOCALE_INFO, type Lang } from "@/i18n/config";
import "@/styles/lang-switch.css";

/**
 * Selector de idioma discreto (ES | EN). Enlaces normales: funcionan sin JavaScript. Cada
 * enlace lleva `?lang=` y la proxy guarda la elección en la cookie `awanta-lang` antes de
 * redirigir a la misma página en ese idioma. Sin «use client»: en la landing no suma JS.
 */
export function LangLinks({
  lang,
  hrefs,
  label,
  tone = "azul",
  className = "",
  onPick,
}: {
  lang: Lang;
  hrefs: Record<Lang, string>;
  /** Nombre del grupo para lectores de pantalla («Idioma» / «Language»). */
  label: string;
  tone?: "azul" | "tinta" | "claro";
  className?: string;
  onPick?: (lang: Lang, e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <div className={`lsw lsw--${tone} ${className}`} role="group" aria-label={label}>
      {LOCALES.map((l) => {
        const info = LOCALE_INFO[l];
        const current = l === lang;
        return (
          <a
            key={l}
            href={hrefs[l]}
            hrefLang={info.html}
            lang={info.html}
            className="lsw__opt"
            aria-current={current ? "true" : undefined}
            onClick={onPick && !current ? (e) => onPick(l, e) : undefined}
          >
            {info.short}
            <span className="lsw__sr"> {info.name}</span>
          </a>
        );
      })}
    </div>
  );
}
