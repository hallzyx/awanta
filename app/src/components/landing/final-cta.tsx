import Link from "next/link";
import { REPO_URL, type LandingDict } from "@/i18n/landing";
import { Palm } from "./palm";

export function FinalCta({ t, appHref }: { t: LandingDict; appHref: string }) {
  const f = t.final;
  return (
    <section className="m-final" aria-labelledby="final-titulo">
      <div className="m-wrap m-final__in" data-reveal>
        <span className="m-final__ring" aria-hidden="true">
          <Palm />
        </span>
        <h2 id="final-titulo" className="m-h2 m-final__title">
          {f.titulo}
        </h2>
        <p className="m-lead m-lead--on-azul m-final__lead">{f.bajada}</p>
        <div className="m-final__ctas">
          <Link href={appHref} prefetch={false} className="m-btn m-btn--light">
            {f.cta}
          </Link>
          <a href={REPO_URL} className="m-btn m-btn--ghost" target="_blank" rel="noopener noreferrer">
            {f.codigo}
            <span className="m-sr"> {t.footer.externo}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
