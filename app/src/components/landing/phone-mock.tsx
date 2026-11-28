import { mano } from "@/copy/landing-mano";
import { Cord, Knob, Palm } from "./palm";

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path
        d={up ? "M12 20V5M5 12l7-7 7 7" : "M12 4v15M5 12l7 7 7-7"}
        stroke="currentColor"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Mock del inicio de la app con la identidad La Mano: saldo, perilla de reglas, tres acciones y
 * un retiro esperando con la cuerda y el botón «Mantén la palma». Es una imagen: para lectores
 * de pantalla se resume en `label`.
 */
export function PhoneMock({ label }: { label: string }) {
  const p = mano.phone;
  return (
    <div className="m-phone" role="img" aria-label={label}>
      <div className="m-phone__screen">
        <div className="m-phone__status">
          <span>{p.hora}</span>
          <span className="m-phone__signal">
            <i />
            <i />
            <i />
            <b />
          </span>
        </div>
        <div className="m-phone__top">
          <span className="m-chip-practica">
            <i />
            {p.practica}
          </span>
          <span className="m-phone__avatar">{p.avatar}</span>
        </div>
        <p className="m-phone__label">{p.saldoLabel}</p>
        <p className="m-phone__balance">
          {p.saldo}
          <span>{p.centavos}</span>
        </p>
        <div className="m-phone__rules">
          <Knob className="m-phone__knob" />
          <div>
            <p className="m-phone__rule">{p.regla}</p>
            <p className="m-phone__rule-opts">
              {p.reglas.map((r, i) => (
                <span key={r}>
                  {i > 0 && " · "}
                  {i === 1 ? <b>{r}</b> : r}
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="m-phone__acts">
          {p.acciones.map((a, i) => (
            <span key={a} className="m-phone__act">
              <span className={`m-phone__act-c ${i === 2 ? "is-salvo" : ""}`}>
                {i === 0 && <Arrow />}
                {i === 1 && <Arrow up />}
                {i === 2 && <Palm className="m-phone__act-palm" />}
              </span>
              {a}
            </span>
          ))}
        </div>
        <div className="m-phone__wait">
          <p className="m-phone__wait-t">
            <span>{p.espera}</span>
            <span>{p.sale}</span>
          </p>
          <p className="m-phone__wait-amt">{p.monto}</p>
          <Cord at={0.32} className="m-phone__cord" />
          <p className="m-phone__wait-d">
            {p.destinoA} <b>{p.destinoB}</b> {p.destinoC}
          </p>
          <span className="m-hold m-hold--mock">
            <span className="m-hold__fill m-hold__fill--hint" />
            <span className="m-hold__palm">
              <Palm />
            </span>
            <span className="m-hold__label">{p.mantener}</span>
          </span>
        </div>
        <div className="m-phone__mov">
          {p.movimientos.map(([k, v]) => (
            <p key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </p>
          ))}
        </div>
        <div className="m-phone__tabs">
          {p.tabs.map((t, i) => (
            <span key={t} className={i === 0 ? "is-on" : ""}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
