import type { LandingDict } from "@/i18n/landing";
import { Cord, Palm } from "./palm";
import { SectionHead } from "./section-head";

function Receipt({ r }: { r: LandingDict["confianza"]["recibo"] }) {
  return (
    <figure className="m-receipt" data-reveal>
      <div className="m-receipt__head">
        <span className="m-receipt__tag">{r.etiqueta}</span>
        <span className="m-receipt__palm" aria-hidden="true">
          <Palm />
        </span>
      </div>
      <p className="m-receipt__title">{r.titulo}</p>
      <p className="m-receipt__amt">{r.monto}</p>
      <div className="m-receipt__cord">
        <Cord at={0.06} tone="on-nube" tied />
        <span className="m-sr">{r.cuerda}</span>
      </div>
      <dl className="m-receipt__rows">
        {r.filas.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <figcaption className="m-receipt__foot">{r.pie}</figcaption>
    </figure>
  );
}

export function TrustSection({ t }: { t: LandingDict }) {
  const c = t.confianza;
  return (
    <section id="confianza" className="m-section m-section--tinta" aria-labelledby="confianza-titulo">
      <div className="m-wrap">
        <SectionHead id="confianza-titulo" eyebrow={c.eyebrow} title={c.titulo} lead={c.bajada} tone="on-tinta" />
        <div className="m-trust">
          <ul className="m-trust__cards">
            {c.tarjetas.map((t, i) => (
              <li key={t.dato} className={`m-fact m-fact--${t.tono}`} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }}>
                <p className="m-fact__dato">{t.dato}</p>
                <h3 className="m-fact__title">{t.titulo}</h3>
                <ul className="m-fact__list">
                  {t.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <Receipt r={c.recibo} />
        </div>
      </div>
    </section>
  );
}
