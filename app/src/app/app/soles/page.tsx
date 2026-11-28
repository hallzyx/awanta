"use client";

import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/app/shell";
import { Note } from "@/components/app/ui";
import { money } from "@/lib/format";
import { useVault } from "@/lib/store";

/** Tipo de cambio ILUSTRATIVO (valor redondo), no es un dato de mercado. */
const TC_EJEMPLO = 3.5;

export default function SolesPage() {
  const { vault } = useVault();
  const [raw, setRaw] = useState("500");
  const n = Number(raw) || 0;
  const destino = vault?.rescate.nombre ?? "tu exchange";
  const soles = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(n * TC_EJEMPLO);
  return (
    <>
      <TopBar width="task" title="Llevar a soles" back="/app/cuenta" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        <div className="ma-task">
          <p className="ma-band" role="note">
            Vista previa · No conectado a ningún exchange
          </p>
          <h1 className="ma-title">Awanta no cambia plata: la lleva a donde tú la cambias.</h1>
          <ol className="ma-stack">
            {[
              `Sacas de tu baúl a tu cuenta del exchange (por ejemplo, «${destino}»). Si pasa tu límite del día, espera: nadie te apura.`,
              "En tu exchange vendes los USDC por soles (P2P, Yape, Plin o banco, según el exchange).",
              "Cobras en soles en tu cuenta de siempre.",
            ].map((p, i) => (
              <li key={p} className="ma-row" style={{ alignItems: "flex-start" }}>
                <span className="ma-avatar ma-avatar--sm ma-avatar--soft" aria-hidden="true">
                  {i + 1}
                </span>
                <span style={{ paddingTop: 6 }}>{p}</span>
              </li>
            ))}
          </ol>
          <div className="ma-card ma-stack">
            <label htmlFor="soles-monto" className="ma-label">
              Si sacas
            </label>
            <input id="soles-monto" className="ma-input" inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value.replace(/[^0-9.]/g, ""))} />
            <p className="ma-lead" aria-live="polite">
              {money(n)} serían unos <b>S/ {soles}</b> <span className="ma-pill ma-pill--soft">ejemplo</span>
            </p>
            <p className="ma-small ma-muted">Tipo de cambio ilustrativo (S/ {TC_EJEMPLO} por dólar). No es una cotización ni una oferta.</p>
          </div>
          <Note>Hoy no integramos ninguna rampa. Cuando exista una verificada, aparecerá aquí como destino con nombre.</Note>
          <Link href="/app/sacar" className="ma-btn ma-btn--primary ma-btn--lg ma-btn--block">
            Sacar a mi exchange
          </Link>
        </div>
      </main>
    </>
  );
}
