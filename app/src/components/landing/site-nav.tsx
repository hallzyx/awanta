import Link from "next/link";
import type { Lang } from "@/i18n/config";
import type { LandingDict } from "@/i18n/landing";
import { LangLinks } from "../lang-switch";
import { Wordmark } from "./wordmark";

export function SiteNav({ t, lang, appHref, langHrefs }: { t: LandingDict; lang: Lang; appHref: string; langHrefs: Record<Lang, string> }) {
  const n = t.nav;
  return (
    <header className="m-nav">
      <div className="m-wrap m-nav__in">
        <a href="#inicio" className="m-nav__brand" aria-label={n.inicio}>
          <Wordmark className="m-nav__wordmark" title="" />
        </a>
        <nav aria-label={n.principal} className="m-nav__links">
          <ul>
            {n.links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <LangLinks lang={lang} hrefs={langHrefs} label={t.idioma.grupo} className="m-nav__lang" />
        <Link href={appHref} prefetch={false} className="m-btn m-btn--light m-btn--sm m-nav__cta">
          <span className="m-only-sm">{n.cta}</span>
          <span className="m-only-lg">{n.ctaLargo}</span>
        </Link>
      </div>
    </header>
  );
}
