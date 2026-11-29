import { LOCALES, LOCALE_INFO, type Lang } from "@/i18n/config";
import "@/styles/lang-switch.css";

/**
 * Quiet language switch (ES | EN). Plain links, so they work without JavaScript. Each link
 * carries `?lang=` and the proxy stores `awanta-lang` before redirecting to the same page
 * in that language. No "use client": the landing does not pay for this in JavaScript.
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
  /** Accessible name of the group ("Idioma" / "Language"). */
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
