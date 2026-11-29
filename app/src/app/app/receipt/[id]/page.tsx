// One receipt (/app/receipt/[id]). A movement that already happened. The id is the
// transaction signature on devnet, which the public explorer can open.

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Receipt } from "@/components/app/receipt";
import { TopBar } from "@/components/app/shell";
import { EmptyState, ErrorNote, Skeleton } from "@/components/app/ui";
import { useAppDict } from "@/i18n/client";
import { useVault } from "@/lib/store";
import type { Movement } from "@/lib/types";

export default function ReciboPage() {
  const r = useAppDict().recibo;
  const volver = useAppDict().comun.volverBaul;
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params?.id ?? "");
  const { client } = useVault();
  const [m, setM] = useState<Movement | null | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(async () => {
    if (!client || !id) return;
    setError(null);
    try {
      setM(await client.getReceipt(id));
    } catch (e) {
      setError(e);
    }
  }, [client, id]);

  useEffect(() => {
    // Load the receipt from the network or the simulator.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // On arrival, focus the receipt title so a screen reader announces it.
  useEffect(() => {
    if (m) document.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
  }, [m]);

  return (
    <>
      <TopBar width="task" title={r.titulo} close="/app/home" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        <div className="ma-task">
          {error ? (
            <ErrorNote error={error} onRetry={() => void load()} />
          ) : m === undefined ? (
            <div className="ma-stack" aria-busy="true">
              <Skeleton h={220} r={28} />
              <Skeleton h={200} r={20} />
            </div>
          ) : m === null ? (
            <div className="ma-card">
              <EmptyState
                title={r.noEncontradoT}
                action={
                  <Link href="/app/activity" className="ma-btn ma-btn--primary">
                    {r.verMovimientos}
                  </Link>
                }
              >
                {r.noEncontrado}
              </EmptyState>
            </div>
          ) : (
            <>
              <Receipt m={m} />
              <Link href="/app/home" className="ma-btn ma-btn--ghost ma-btn--block">
                {volver}
              </Link>
            </>
          )}
        </div>
      </main>
    </>
  );
}
