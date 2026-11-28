import type { LandingDict } from "@/i18n/landing";
import { HoldDemo } from "./hold-demo";
import { SectionHead } from "./section-head";

export function DemoSection({ t }: { t: LandingDict }) {
  const d = t.demo;
  return (
    <section id="prueba" className="m-section m-section--azul m-demo-sec" aria-labelledby="prueba-titulo">
      <div className="m-wrap m-split">
        <div className="m-split__text">
          <SectionHead id="prueba-titulo" eyebrow={d.eyebrow} title={d.titulo} lead={d.bajada} tone="on-azul" />
          <ul className="m-ticks m-ticks--on-azul" data-reveal>
            {d.puntos.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="m-split__media" data-reveal>
          <HoldDemo d={d} />
        </div>
      </div>
    </section>
  );
}
