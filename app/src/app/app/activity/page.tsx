// Activity (/app/activity). Every movement of this vault, grouped by day. A finished row
// opens its receipt. A waiting withdrawal opens /app/withdrawal.

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MovementList, MovementSkeleton } from "@/components/app/movements";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { EmptyState, ErrorNote } from "@/components/app/ui";
import { WaitSummary } from "@/components/app/wait";
import { useAppDict } from "@/i18n/client";
import { useVault } from "@/lib/store";
import type { MovementKind } from "@/lib/types";

const FILTERS: { id: "todo" | "entradas" | "salidas" | "frenos" | "reglas"; tipos: MovementKind[] | null }[] = [
  { id: "todo", tipos: null },
  { id: "entradas", tipos: ["guardado"] },
  { id: "salidas", tipos: ["al_toque", "enviado", "a_salvo"] },
  { id: "frenos", tipos: ["frenado", "regla_cancelada"] },
  { id: "reglas", tipos: ["creado", "regla_pedida", "regla_aplicada", "regla_endurecida", "regla_cancelada"] },
];

export default function MovimientosPage() {
  const t = useAppDict();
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
      <TopBar width="narrow" title={t.movs.titulo} />
      <main id="contenido" className="ma-content ma-content--narrow" tabIndex={-1}>
        <div className="ma-stack ma-stack--lg">
          {esperando.length > 0 && (
            <section className="ma-stack" aria-labelledby="esperando-t">
              <h2 id="esperando-t" className="ma-h2">
                {t.movs.esperando}
              </h2>
              {esperando.map((r) => (
                <WaitSummary key={r.id} r={r} href={`/app/withdrawal?id=${encodeURIComponent(r.id)}`} />
              ))}
            </section>
          )}
          <section aria-labelledby="hist-t" className="ma-stack">
            <div className="ma-row ma-row--between" style={{ flexWrap: "wrap" }}>
              <h2 id="hist-t" className="ma-h2">
                {t.movs.cuerda}
              </h2>
              <p className="ma-small ma-muted">{t.movs.cadaNudo}</p>
            </div>
            <div className="ma-seg" role="group" aria-label={t.movs.filtrar}>
              {FILTERS.map((x) => (
                <button key={x.id} type="button" aria-pressed={f === x.id} onClick={() => setF(x.id)}>
                  {t.movs.filtros[x.id]}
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
                  title={f === "todo" ? t.movs.vacio : t.movs.nada}
                  action={
                    f === "todo" ? (
                      <Link href="/app/add" className="ma-btn ma-btn--primary">
                        {t.movs.guardar}
                      </Link>
                    ) : (
                      <button type="button" className="ma-btn ma-btn--outline" onClick={() => setF("todo")}>
                        {t.movs.verTodo}
                      </button>
                    )
                  }
                >
                  {f === "todo" ? t.movs.vacioTxt : t.movs.nadaTxt}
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
