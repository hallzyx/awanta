"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ConnectOptions } from "@/components/app/connect";
import { HoldButton } from "@/components/app/hold";
import { PalmLoader } from "@/components/app/icons";
import { TopBar } from "@/components/app/shell";
import { Button, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { Cord, labelEstado, useCountdown } from "@/components/app/wait";
import { formatFechaHora, money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import type { PendingWithdrawal, VaultState } from "@/lib/types";
import { explainError } from "@/lib/vault";

function RetiroInner() {
  const params = useSearchParams();
  const id = params.get("id");
  const vaultParam = params.get("vault");
  const nuevo = params.get("nuevo") === "1";
  const { client, loading, wallet, vault: own } = useVault();
  const [other, setOther] = useState<VaultState | null>(null);
  const [otherError, setOtherError] = useState<unknown>(null);
  const external = Boolean(vaultParam && vaultParam !== own?.direccion);

  const loadOther = useCallback(async () => {
    if (!client || !vaultParam || !external) return;
    try {
      const v = await client.getVaultAt(vaultParam);
      setOther(v);
      setOtherError(v ? null : new Error("not_found"));
    } catch (e) {
      setOtherError(e);
    }
  }, [client, vaultParam, external]);

  useEffect(() => {
    if (loading || !external) return;
    // Baúl de otra persona (enlace del bot o persona de confianza): lo leemos de la red.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOther();
    const t = window.setInterval(() => void loadOther(), 10_000);
    return () => window.clearInterval(t);
  }, [loading, external, loadOther, wallet]);

  const target = external ? other : own;
  const r = target?.retiros.find((x) => x.id === id) ?? (id ? undefined : target?.retiros.find((x) => x.estado === "esperando"));

  return (
    <>
      <TopBar width="task" title="Retiro" back="/app/inicio" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        {loading || (external && !other && !otherError) ? (
          <div className="ma-task" aria-busy="true">
            <Skeleton h={300} r={24} />
          </div>
        ) : external && otherError ? (
          <ErrorNote error={otherError} onRetry={() => void loadOther()} />
        ) : !wallet ? (
          <div className="ma-task">
            <h1 className="ma-title">Entra para frenarlo</h1>
            <p className="ma-lead">Solo la dueña del baúl o su persona de confianza pueden frenar este retiro. Entra con esa billetera.</p>
            <ConnectOptions onConnected={() => void loadOther()} />
          </div>
        ) : !target ? (
          <Note>No encontramos ese baúl. <Link className="ma-link" href="/app/inicio">Ir a mi baúl</Link></Note>
        ) : !r ? (
          <div className="ma-task">
            <Note title="No hay retiros esperando.">Todo tranquilo en este baúl.</Note>
            <Link href="/app/inicio" className="ma-btn ma-btn--primary ma-btn--block">
              Ir a mi baúl
            </Link>
          </div>
        ) : (
          <Detalle r={r} vault={target} nuevo={nuevo} />
        )}
      </main>
    </>
  );
}

function Detalle({ r, vault, nuevo }: { r: PendingWithdrawal; vault: VaultState; nuevo: boolean }) {
  const { client } = useVault();
  const router = useRouter();
  const c = useCountdown(r.pedidoEl, r.saleEl);
  const [error, setError] = useState<unknown>(null);
  const [sending, setSending] = useState(false);
  const esperando = r.estado === "esperando";
  const puede = vault.rol === "duena" || vault.rol === "confianza";

  const frenar = async () => {
    if (!client) return;
    setError(null);
    try {
      const m = await client.cancelWithdrawal(r.id, vault.direccion);
      router.push(`/app/recibo/${encodeURIComponent(m.id)}`);
    } catch (e) {
      setError(e);
      throw e;
    }
  };
  const enviar = async () => {
    if (!client) return;
    setSending(true);
    setError(null);
    try {
      const m = await client.executeWithdrawal(r.id, vault.direccion);
      router.push(`/app/recibo/${encodeURIComponent(m.id)}`);
    } catch (e) {
      setError(e);
      setSending(false);
    }
  };

  return (
    <div className="ma-task">
      {nuevo && esperando && (
        <Note tone="ok" title="Listo, pediste el retiro.">
          Va a esperar; si cambias de idea, frénalo aquí.
        </Note>
      )}
      {vault.rol === "confianza" && (
        <Note>
          Estás cuidando el baúl de <b>{vault.duena.nombre || shortAddress(vault.duena.direccion)}</b>. Puedes frenar, pero nunca sacar.
        </Note>
      )}
      <section className={`ma-wait ${r.simulado && esperando ? "ma-wait--simulado" : ""} ${!esperando ? "ma-wait--done" : ""}`} aria-labelledby="retiro-t">
        {r.simulado && esperando && <span className="ma-wait__flag">¿No fuiste tú? Frénalo aquí.</span>}
        <p className="ma-wait__top">
          <span id="retiro-t">{esperando ? (r.simulado ? "Alguien pidió este retiro" : "Retiro esperando") : labelEstado(r.estado)}</span>
          <span>{formatFechaHora(new Date(r.pedidoEl))}</span>
        </p>
        <p className="ma-amount ma-amount--lg">{money(r.monto)}</p>
        <p className="ma-wait__dest">
          Hacia <b>{r.destino.nombre}</b> ({shortAddress(r.destino.direccion)})
        </p>
        {esperando && (
          <div className="ma-stack ma-stack--sm" style={{ margin: "8px 0 4px" }}>
            <p className="ma-small" style={{ color: "var(--m-txt-on-azul)" }}>
              {c.vencido ? "La espera terminó" : "Sale en"}
            </p>
            <p className="ma-amount ma-amount--xl ma-num" aria-live="off" role="timer" aria-label={c.vencido ? "La espera terminó" : `Sale en ${c.restante?.spoken ?? ""}`}>
              {c.vencido ? "0 s" : (c.restante?.short ?? "…")}
            </p>
          </div>
        )}
        <Cord at={esperando ? c.at : 1} tied={r.estado === "frenado" || r.estado === "anulado"} closed={r.estado === "enviado"} tone={esperando ? "on-azul" : "on-nube"} />
        {esperando && puede && <HoldButton onDone={frenar} hint={r.simulado ? "No fui yo" : undefined} />}
        {esperando && c.vencido && (
          <Button variant="light" block onClick={enviar} busy={sending} busyLabel="Enviando…">
            Enviar ahora
          </Button>
        )}
        {error ? (
          <div className="ma-note ma-note--on-azul">
            <ErrorInline error={error} />
          </div>
        ) : null}
      </section>
      {esperando && !c.vencido && (
        <p className="ma-small ma-muted">
          Cuando termine la espera, el retiro no sale solo: alguien tiene que enviarlo (tú, o cualquiera, porque el destino ya está fijo).
        </p>
      )}
      {esperando && vault.rol === "duena" && !r.simulado && (
        <Link href="/app/inicio" className="ma-btn ma-btn--outline ma-btn--block">
          Fui yo, todo bien
        </Link>
      )}
      {!esperando && (
        <Link href="/app/movimientos" className="ma-btn ma-btn--outline ma-btn--block">
          Ver en movimientos
        </Link>
      )}
    </div>
  );
}

function ErrorInline({ error }: { error: unknown }) {
  const e = explainError(error);
  return (
    <span role="alert">
      <b>{e.titulo}</b> {e.detalle}
    </span>
  );
}

export default function RetiroPage() {
  return (
    <Suspense fallback={<PalmLoader />}>
      <RetiroInner />
    </Suspense>
  );
}
