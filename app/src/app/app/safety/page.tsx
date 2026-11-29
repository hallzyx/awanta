// Move to safety (/app/safety). Owner or trusted person, after a 3-second hold in the UI.
// Sends the whole balance to the rescue token account and voids older withdrawal requests.
// The trusted person cannot choose a different destination.

"use client";

import Link from "next/link";
import { useState } from "react";
import { HoldButton } from "@/components/app/hold";
import { Rescue } from "@/components/app/icons";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { EmptyState, ErrorNote, Money, Note, Skeleton, Success } from "@/components/app/ui";
import { useAppDict, useFmt } from "@/i18n/client";
import { money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import { enEspera, pendingChanges } from "@/lib/vault";
import type { Movement } from "@/lib/types";

export default function SalvarPage() {
  const s = useAppDict().salvar;
  const fmt = useFmt();
  const volver = useAppDict().comun.volverBaul;
  const { ready } = useNeedVault();
  const { vault, client } = useVault();
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState<Movement | null>(null);

  if (done) {
    return (
      <>
        <TopBar width="task" title={s.titulo} close="/app/home" />
        <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
          <div className="ma-task">
            <Success title={s.listoT} tone="frenado">
              {s.listoA(money(done.monto ?? 0))}
              <b>{done.destino?.nombre}</b>
              {s.listoB}
            </Success>
            <div className="ma-task__foot">
              <Link href={`/app/receipt/${encodeURIComponent(done.id)}`} className="ma-btn ma-btn--primary ma-btn--lg ma-btn--block">
                {s.verRecibo}
              </Link>
              <Link href="/app/home" className="ma-btn ma-btn--ghost ma-btn--block">
                {volver}
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!ready || !vault) {
    return (
      <>
        <TopBar width="task" title={s.titulo} close="/app/home" />
        <main id="contenido" className="ma-content ma-content--task">
          <div className="ma-task" aria-busy="true">
            <Skeleton h={40} />
            <Skeleton h={220} r={24} />
          </div>
        </main>
      </>
    );
  }

  const esperando = vault.retiros.filter((r) => r.estado === "esperando");
  const cambios = pendingChanges(vault);

  const salvar = async () => {
    if (!client) return;
    setError(null);
    try {
      setDone(await client.secureAll());
    } catch (e) {
      setError(e);
      throw e;
    }
  };

  return (
    <>
      <TopBar width="task" title={s.titulo} close="/app/home" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        <div className="ma-task">
          <div className="ma-stack ma-stack--sm">
            <h1 className="ma-title">{s.respira}</h1>
            <p className="ma-lead">{s.bajada}</p>
          </div>

          {esperando.length > 0 && (
            <Note
              title={s.soloFrenarT}
              actions={
                <Link className="ma-link" href={`/app/withdrawal?id=${encodeURIComponent(esperando[0].id)}`}>
                  {s.frenarX(money(esperando[0].monto))}
                </Link>
              }
            >
              {s.soloFrenar}
            </Note>
          )}

          {vault.saldo <= 0 ? (
            <div className="ma-card">
              <EmptyState title={s.vacioT}>{s.vacio}</EmptyState>
            </div>
          ) : (
            <section className="ma-card ma-card--tinta ma-stack on-dark" aria-labelledby="salvo-t">
              <p id="salvo-t" style={{ color: "var(--m-txt-on-tinta)" }}>
                {s.todo}
              </p>
              <Money value={vault.saldo} size="lg" />
              <div className="ma-row" style={{ alignItems: "flex-start" }}>
                <Rescue width={22} height={22} style={{ color: "var(--m-lima)", flex: "none", marginTop: 2 }} />
                <p style={{ color: "var(--m-nube)" }}>
                  {s.iraA}
                  <b>«{vault.rescate.nombre}»</b> ({shortAddress(vault.rescate.direccion)})
                  {vault.rescate.registradaEl ? s.elegidaEl(fmt.fechaCorta(new Date(vault.rescate.registradaEl))) : s.tuRescate}
                  {s.nadieCambia}
                </p>
              </div>
              {(esperando.length > 0 || cambios.length > 0) && (
                <p className="ma-small" style={{ color: "var(--m-txt-on-tinta)" }}>
                  {esperando.length === 1 && s.retiroSinEfecto(money(enEspera(vault)))}
                  {esperando.length > 1 && s.retirosSinEfecto(esperando.length, money(enEspera(vault)))}
                  {cambios.length > 0 && s.cambiosTambien}
                </p>
              )}
              <HoldButton
                ms={3000}
                label={s.mantener}
                holdingLabel={s.manteniendo}
                doneLabel={s.poniendo}
                hint={s.noDeshacer}
                instructions={s.instrucciones}
                onDone={salvar}
              />
            </section>
          )}
          <ErrorNote error={error} />
          <p className="ma-small ma-muted">
            {s.pie}
          </p>
        </div>
      </main>
    </>
  );
}
