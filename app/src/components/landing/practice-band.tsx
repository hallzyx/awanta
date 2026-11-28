import type { LandingDict } from "@/i18n/landing";

/** Banda superior: Modo práctica siempre visible, con la luz lima (lo activo ahora). */
export function PracticeBand({ t }: { t: LandingDict }) {
  const b = t.banda;
  return (
    <div className="m-band" role="note" aria-label={b.luz}>
      <div className="m-wrap m-band__in">
        <span className="m-band__pill">
          <span className="m-band__light" aria-hidden="true" />
          {b.luz}
        </span>
        <span className="m-band__text">
          <span className="m-only-lg">{b.texto}</span>
          <span className="m-only-sm">{b.corto}</span>
        </span>
        <a className="m-band__link" href="#modo-practica">
          {b.enlace}
        </a>
      </div>
    </div>
  );
}
