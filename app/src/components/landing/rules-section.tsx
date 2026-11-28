import type { LandingDict } from "@/i18n/landing";
import { PresetsDial } from "./presets-dial";
import { SectionHead } from "./section-head";

export function RulesSection({ t }: { t: LandingDict }) {
  const r = t.reglas;
  return (
    <section id="reglas" className="m-section m-section--nube" aria-labelledby="reglas-titulo">
      <div className="m-wrap">
        <SectionHead id="reglas-titulo" eyebrow={r.eyebrow} title={r.titulo} lead={r.bajada} />
        <PresetsDial r={r} presets={t.presets} />
        <div className="m-notes" data-reveal>
          <p className="m-note m-note--ojo">
            <b>{r.ojoTitulo}.</b> {r.ojo}
          </p>
          <p className="m-note">
            {r.aflojar} {r.practica}
          </p>
        </div>
      </div>
    </section>
  );
}
