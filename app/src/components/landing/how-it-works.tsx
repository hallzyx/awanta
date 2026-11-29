import type { LandingDict } from "@/i18n/landing";
import { Cord, Palm } from "./palm";
import { SectionHead } from "./section-head";

/** Decorative mini-screens. The fact is already in the text of each step. */
type Ilus = LandingDict["como"]["ilus"];

function IlusGuardas({ i }: { i: Ilus }) {
  return (
    <div className="m-ilus m-ilus--guardas" aria-hidden="true">
      <span className="m-ilus__pill m-ilus__pill--app">{i.app}</span>
      <span className="m-ilus__flow">
        <svg viewBox="0 0 24 40" width="18" height="30" focusable="false">
          <path d="M12 3v32M5 28l7 7 7-7" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <b>{i.monto}</b>
      </span>
      <span className="m-ilus__pill m-ilus__pill--baul">
        <Palm className="m-ilus__palm" />
        {i.baul}
      </span>
    </div>
  );
}

function IlusEspera({ i }: { i: Ilus }) {
  return (
    <div className="m-ilus m-ilus--espera" aria-hidden="true">
      <div className="m-ilus__wait">
        <span className="m-ilus__wait-t">{i.sale}</span>
        <b className="m-ilus__wait-amt">{i.monto2}</b>
        <Cord at={0.18} />
      </div>
    </div>
  );
}

function IlusFrena({ i }: { i: Ilus }) {
  return (
    <div className="m-ilus m-ilus--frena" aria-hidden="true">
      <span className="m-ilus__ring">
        <Palm className="m-ilus__ring-palm" />
      </span>
      <span className="m-ilus__stamp">
        <b>{i.frenado}</b>
        <span>{i.sigue}</span>
      </span>
    </div>
  );
}

const ILUS = [IlusGuardas, IlusEspera, IlusFrena];

export function HowItWorks({ t }: { t: LandingDict }) {
  const c = t.como;
  return (
    <section id="como" className="m-section m-section--nube" aria-labelledby="como-titulo">
      <div className="m-wrap">
        <SectionHead id="como-titulo" eyebrow={c.eyebrow} title={c.titulo} lead={c.bajada} />
        <ol className="m-steps">
          {c.pasos.map((p, n) => {
            const Ilus = ILUS[n];
            return (
              <li key={p.titulo} className="m-step" data-reveal style={{ ["--d" as string]: `${n * 90}ms` }}>
                <Ilus i={c.ilus} />
                <div className="m-step__body">
                  <span className="m-step__n" aria-hidden="true">
                    {n + 1}
                  </span>
                  <h3 className="m-h3">{p.titulo}</h3>
                  <p>{p.texto}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
