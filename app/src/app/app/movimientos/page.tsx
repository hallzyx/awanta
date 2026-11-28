"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MovementList, MovementSkeleton } from "@/components/app/movements";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { EmptyState, ErrorNote, PracticePill } from "@/components/app/ui";
import { WaitSummary } from "@/components/app/wait";
import { useVault } from "@/lib/store";
import type { MovementKind } from "@/lib/types";

const FILTERS: { id: string; label: string; tipos: MovementKind[] | null }[] = [
  { id: "todo", label: "Todo", tipos: null },
  { id: "entradas", label: "Entradas", tipos: ["guardado"] },
  { id: "salidas", label: "Salidas", tipos: ["al_toque", "enviado", "a_salvo"] },
  { id: "frenos", label: "Frenados", tipos: ["frenado", "regla_cancelada"] },
  { id: "reglas", label: "Reglas", tipos: ["creado", "regla_pedida", "regla_aplicada", "regla_endurecida", "regla_cancelada"] },
];

export default function MovimientosPage() {
  const { ready } = useNeedVault();
  const { vault, activity, activityError, refreshActivity } = useVault();
  const [f, setF] = useState("todo");

  useEffect(() => {
    if (ready) void refreshActivity();
  }, [ready, refreshActivity]);

  const tipos = FILTERS.find((x) => x.id === f)?.tipos;
  const items = (activity ?? []).filter((m) => !tipos || tipos.includes(m.tipo));
  const esperando = vault?.retiros.filter((r) => r.estado === "esperando") ?? [];

  return (
    <>
      <TopBar width="narrow" title="Movimientos" end={<span className="ma-only-mobile"><PracticePill /></span>} />
      <main id="contenido" className="ma-content ma-content--narrow" tabIndex={-1}>
        <div className="ma-stack ma-stack--lg">
          {esperando.length > 0 && (
            <section className="ma-stack" aria-labelledby="esperando-t">
              <h2 id="esperando-t" className="ma-h2">
                Esperando
              </h2>
              {esperando.map((r) => (
                <WaitSummary key={r.id} r={r} href={`/app/retiro?id=${encodeURIComponent(r.id)}`} />
              ))}
            </section>
          )}
          <section aria-labelledby="hist-t" className="ma-stack">
            <div className="ma-row ma-row--between" style={{ flexWrap: "wrap" }}>
              <h2 id="hist-t" className="ma-h2">
                Tu cuerda
              </h2>
              <p className="ma-small ma-muted">Cada nudo es un movimiento, con su recibo.</p>
            </div>
            <div className="ma-seg" role="group" aria-label="Filtrar movimientos">
              {FILTERS.map((x) => (
                <button key={x.id} type="button" aria-pressed={f === x.id} onClick={() => setF(x.id)}>
                  {x.label}
                </button>
              ))}
            </div>
            <div className="ma-card" style={{ paddingTop: 4 }}>
              {activityError && !activity ? (
                <ErrorNote error={activityError} onRetry={() => void refreshActivity()} />
              ) : !ready || activity === null ? (
                <MovementSkeleton rows={6} />
              ) : items.length === 0 ? (
                <EmptyState
                  title={f === "todo" ? "Todavía no hay movimientos" : "Nada por aquí"}
                  action={
                    f === "todo" ? (
                      <Link href="/app/guardar" className="ma-btn ma-btn--primary">
                        Guardar plata de prueba
                      </Link>
                    ) : (
                      <button type="button" className="ma-btn ma-btn--outline" onClick={() => setF("todo")}>
                        Ver todo
                      </button>
                    )
                  }
                >
                  {f === "todo" ? "Cuando guardes, saques o frenes, cada movimiento queda aquí con su recibo." : "No hay movimientos de este tipo todavía."}
                </EmptyState>
              ) : (
                <MovementList items={items} />
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
