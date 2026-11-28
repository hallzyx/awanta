import Link from "next/link";
import { mano } from "@/copy/landing-mano";
import { Wordmark } from "./wordmark";

export function SiteNav() {
  const n = mano.nav;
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
        <Link href="/app" prefetch={false} className="m-btn m-btn--light m-btn--sm m-nav__cta">
          <span className="m-only-sm">{n.cta}</span>
          <span className="m-only-lg">{n.ctaLargo}</span>
        </Link>
      </div>
    </header>
  );
}
