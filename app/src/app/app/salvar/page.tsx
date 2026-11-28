"use client";

import Link from "next/link";
import { useState } from "react";
import { HoldButton } from "@/components/app/hold";
import { Rescue } from "@/components/app/icons";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { EmptyState, ErrorNote, Money, Note, Skeleton, Success } from "@/components/app/ui";
import { formatFechaCorta, money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import { enEspera, pendingChanges } from "@/lib/vault";
import type { Movement } from "@/lib/types";

export default function SalvarPage() {
  const { ready } = useNeedVault();
  const { vault, client } = useVault();
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState<Movement | null>(null);

  if (done) {
    return (
      <>
        <TopBar width="task" title="Poner a salvo" close="/app/inicio" />
        <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
          <div className="ma-task">
            <Success title="Listo. Tu plata está a salvo." tone="frenado">
              {money(done.monto ?? 0)} llegaron a <b>{done.destino?.nombre}</b>. Tu plata sigue siendo tuya: solo cambió de lugar.
            </Success>
            <div className="ma-task__foot">
              <Link href={`/app/recibo/${encodeURIComponent(done.id)}`} className="ma-btn ma-btn--primary ma-btn--lg ma-btn--block">
                Ver recibo
              </Link>
              <Link href="/app/inicio" className="ma-btn ma-btn--ghost ma-btn--block">
                Volver a mi baúl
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
        <TopBar width="task" title="Poner a salvo" close="/app/inicio" />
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
      <TopBar width="task" title="Poner a salvo" close="/app/inicio" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        <div className="ma-task">
          <div className="ma-stack ma-stack--sm">
            <h1 className="ma-title">Respira. Tu plata sigue siendo tuya.</h1>
            <p className="ma-lead">Si algo huele mal, manda todo a tu cuenta de rescate ahora mismo. Sin espera.</p>
          </div>

          {esperando.length > 0 && (
            <Note
              title="¿Solo quieres frenar un retiro?"
              actions={
                <Link className="ma-link" href={`/app/retiro?id=${encodeURIComponent(esperando[0].id)}`}>
                  Frenar {money(esperando[0].monto)}
                </Link>
              }
            >
              Frenarlo deja el resto de tu plata donde está.
            </Note>
          )}

          {vault.saldo <= 0 ? (
            <div className="ma-card">
              <EmptyState title="No hay nada que poner a salvo">Tu baúl está vacío. Lo que guardes aparecerá aquí.</EmptyState>
            </div>
          ) : (
            <section className="ma-card ma-card--tinta ma-stack on-dark" aria-labelledby="salvo-t">
              <p id="salvo-t" style={{ color: "var(--m-txt-on-tinta)" }}>
                Todo lo de tu baúl
              </p>
              <Money value={vault.saldo} size="lg" />
              <div className="ma-row" style={{ alignItems: "flex-start" }}>
                <Rescue width={22} height={22} style={{ color: "var(--m-lima)", flex: "none", marginTop: 2 }} />
                <p style={{ color: "var(--m-nube)" }}>
                  Irá a <b>«{vault.rescate.nombre}»</b> ({shortAddress(vault.rescate.direccion)})
                  {vault.rescate.registradaEl ? `, la cuenta que elegiste el ${formatFechaCorta(new Date(vault.rescate.registradaEl))}` : ", tu cuenta de rescate"}.
                  Nadie puede cambiar este destino ahora.
                </p>
              </div>
              {(esperando.length > 0 || cambios.length > 0) && (
                <p className="ma-small" style={{ color: "var(--m-txt-on-tinta)" }}>
                  {esperando.length === 1 && `El retiro esperando (${money(enEspera(vault))}) queda sin efecto. `}
                  {esperando.length > 1 && `Los ${esperando.length} retiros esperando (${money(enEspera(vault))}) quedan sin efecto. `}
                  {cambios.length > 0 && "Los cambios de reglas pendientes también."}
                </p>
              )}
              <HoldButton
                ms={3000}
                label="Mantén 3 s para poner todo a salvo"
                holdingLabel="Sigue manteniendo…"
                doneLabel="Poniendo a salvo…"
                hint="No se puede deshacer"
                instructions="Mantén presionado tres segundos para mandar todo a tu cuenta de rescate. Si sueltas antes, no pasa nada."
                onDone={salvar}
              />
            </section>
          )}
          <ErrorNote error={error} />
          <p className="ma-small ma-muted">
            Tu persona de confianza también puede hacerlo, pero el destino siempre es tu cuenta de rescate. Para cambiar esa cuenta hay espera.
          </p>
        </div>
      </main>
    </>
  );
}
