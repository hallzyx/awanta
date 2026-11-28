import Link from "next/link";
import type { LandingDict } from "@/i18n/landing";
import { Palm } from "./palm";
import { PhoneMock } from "./phone-mock";

export function Hero({ t, appHref }: { t: LandingDict; appHref: string }) {
  const h = t.hero;
  return (
    <section className="m-hero" aria-labelledby="hero-titulo">
      <div className="m-wrap m-hero__grid">
        <div className="m-hero__copy">
          <p className="m-eyebrow m-eyebrow--on-azul m-enter" style={{ ["--d" as string]: "0ms" }}>
            {h.eyebrow}
          </p>
          <h1 id="hero-titulo" className="m-hero__title">
            {h.titulo} <span className="m-hero__accent">{h.acento}</span>
          </h1>
          <p className="m-hero__lead">
            {h.bajada}
          </p>
          <div className="m-hero__ctas m-enter" style={{ ["--d" as string]: "180ms" }}>
            <Link href={appHref} prefetch={false} className="m-btn m-btn--light">
              {h.cta1}
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
                <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <a href="#como" className="m-btn m-btn--ghost">
              {h.cta2}
            </a>
          </div>
          <ul className="m-hero__notes m-enter" style={{ ["--d" as string]: "240ms" }}>
            {h.notas.map((n) => (
              <li key={n}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
                  <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {n}
              </li>
            ))}
          </ul>
        </div>
        <div className="m-hero__visual">
          <Palm className="m-hero__palm" />
          <div className="m-hero__phone m-enter m-enter--rise" style={{ ["--d" as string]: "120ms" }}>
            <PhoneMock label={h.phoneLabel} p={t.phone} />
          </div>
        </div>
      </div>
    </section>
  );
}
