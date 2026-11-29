import { REPO_URL, type LandingDict } from "@/i18n/landing";
import { SectionHead } from "./section-head";

/** Native accordion (<details>/<summary>): keyboard and screen reader work without JavaScript. */
export function Faq({ t }: { t: LandingDict }) {
  const f = t.faq;
  return (
    <section id="preguntas" className="m-section m-section--nube" aria-labelledby="preguntas-titulo">
      <div className="m-wrap m-faq">
        <div className="m-faq__aside">
          <SectionHead id="preguntas-titulo" eyebrow={f.eyebrow} title={f.titulo} />
          <a className="m-faq__more" href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">
            {f.otra}
            <span className="m-sr"> {t.footer.externo}</span>
          </a>
        </div>
        <div className="m-faq__list" data-reveal>
          {f.items.map((it, i) => (
            <details key={it.q} className="m-faq__item" name="faq" open={i === 0}>
              <summary>
                <span>{it.q}</span>
                <span className="m-faq__icon" aria-hidden="true" />
              </summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
