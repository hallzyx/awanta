// Cash-out preview (/app/cash-out). Illustrative only: a round exchange rate, not a quote
// and not a transfer. Nothing here is signed.

"use client";

import Link from "next/link";
import { useState } from "react";
import { TopBar } from "@/components/app/shell";
import { Note } from "@/components/app/ui";
import { useAppDict, useLang } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/config";
import { money } from "@/lib/format";
import { useVault } from "@/lib/store";

/** Illustrative exchange rate (a round number). Not a market quote and not an offer. */
const TC_EJEMPLO = 3.5;

export default function SolesPage() {
  const s = useAppDict().soles;
  const ejemplo = useAppDict().comun.ejemplo;
  const lang = useLang();
  const { vault } = useVault();
  const [raw, setRaw] = useState("500");
  const n = Number(raw) || 0;
  const destino = vault?.rescate.nombre ?? s.tuExchange;
  const soles = new Intl.NumberFormat(LOCALE_INFO[lang].intl, { maximumFractionDigits: 2 }).format(n * TC_EJEMPLO);
  return (
    <>
      <TopBar width="task" title={s.titulo} back="/app/account" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        <div className="ma-task">
          <p className="ma-band" role="note">
            {s.banda}
          </p>
          <h1 className="ma-title">{s.h1}</h1>
          <ol className="ma-stack">
            {[s.paso1(destino), s.paso2, s.paso3].map((p, i) => (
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
              {s.siSacas}
            </label>
            <input id="soles-monto" className="ma-input" inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value.replace(/[^0-9.]/g, ""))} />
            <p className="ma-lead" aria-live="polite">
              {s.serian(money(n))}
              <b>S/ {soles}</b> <span className="ma-pill ma-pill--soft">{ejemplo}</span>
            </p>
            <p className="ma-small ma-muted">{s.tc(String(TC_EJEMPLO))}</p>
          </div>
          <Note>{s.rampa}</Note>
          <Link href="/app/withdraw" className="ma-btn ma-btn--primary ma-btn--lg ma-btn--block">
            {s.sacar}
          </Link>
        </div>
      </main>
    </>
  );
}
