// One withdrawal (/app/withdrawal). Opened from home, from activity, or from a Telegram
// link (?vault=). The owner or the trusted person can stop it. Anyone can send it once
// executable_at has passed, and only to the destination fixed when it was requested.

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ConnectOptions } from "@/components/app/connect";
import { HoldButton } from "@/components/app/hold";
import { PalmLoader } from "@/components/app/icons";
import { TopBar } from "@/components/app/shell";
import { Button, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { Cord, Countdown, labelEstado, useWaitDone } from "@/components/app/wait";
import { useAppDict, useFmt } from "@/i18n/client";
import { nombreVisible } from "@/i18n/display";
import { money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import type { PendingWithdrawal, VaultState } from "@/lib/types";
import { vaultErrorCode } from "@/lib/vault";

function RetiroInner() {
  const t = useAppDict();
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
    // Someone else's vault (the bot link, or the trusted person). Read it from the network.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOther();
    const t = window.setInterval(() => void loadOther(), 10_000);
    return () => window.clearInterval(t);
  }, [loading, external, loadOther, wallet]);

  const target = external ? other : own;
  const r = target?.retiros.find((x) => x.id === id) ?? (id ? undefined : target?.retiros.find((x) => x.estado === "esperando"));

  return (
    <>
      <TopBar width="task" title={t.retiro.titulo} back="/app/home" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        {loading || (external && !other && !otherError) ? (
          <div className="ma-task" aria-busy="true">
            <Skeleton h={300} r={24} />
          </div>
        ) : external && otherError ? (
          <ErrorNote error={otherError} onRetry={() => void loadOther()} />
        ) : !wallet ? (
          <div className="ma-task">
            <h1 className="ma-title">{t.retiro.entraT}</h1>
            <p className="ma-lead">{t.retiro.entra}</p>
            <ConnectOptions onConnected={() => void loadOther()} />
          </div>
        ) : !target ? (
          <Note>{t.retiro.noBaulA}<Link className="ma-link" href="/app/home">{t.comun.irBaul}</Link></Note>
        ) : !r ? (
          <div className="ma-task">
            <Note title={t.retiro.noHay}>{t.retiro.tranquilo}</Note>
            <Link href="/app/home" className="ma-btn ma-btn--primary ma-btn--block">
              {t.comun.irBaul}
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
  const t = useAppDict();
  const fmt = useFmt();
  const { client } = useVault();
  const router = useRouter();
  const listo = useWaitDone(r.saleEl);
  const [error, setError] = useState<unknown>(null);
  const [sending, setSending] = useState(false);
  const esperando = r.estado === "esperando";
  const puede = vault.rol === "duena" || vault.rol === "confianza";

  const frenar = async () => {
    if (!client) return;
    setError(null);
    try {
      const m = await client.cancelWithdrawal(r.id, vault.direccion);
      router.push(`/app/receipt/${encodeURIComponent(m.id)}`);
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
      router.push(`/app/receipt/${encodeURIComponent(m.id)}`);
    } catch (e) {
      setError(e);
      setSending(false);
    }
  };

  return (
    <div className="ma-task">
      {nuevo && esperando && (
        <Note tone="ok" title={t.retiro.listoT}>
          {t.retiro.listo}
        </Note>
      )}
      {vault.rol === "confianza" && (
        <Note>
          {t.retiro.cuidandoA}<b>{vault.duena.nombre || shortAddress(vault.duena.direccion)}</b>{t.retiro.cuidandoB}
        </Note>
      )}
      <section className={`ma-wait ${r.simulado && esperando ? "ma-wait--simulado" : ""} ${!esperando ? "ma-wait--done" : ""}`} aria-labelledby="retiro-t">
        {r.simulado && esperando && <span className="ma-wait__flag">{t.reloj.noFuiste}</span>}
        <p className="ma-wait__top">
          <span id="retiro-t">{esperando ? (r.simulado ? t.retiro.alguienPidio : t.reloj.retiroEsperando) : labelEstado(r.estado, t)}</span>
          <span>{fmt.fechaHora(new Date(r.pedidoEl))}</span>
        </p>
        <p className="ma-amount ma-amount--lg">{money(r.monto)}</p>
        <p className="ma-wait__dest">
          {t.chrome.hacia} <b>{nombreVisible(r.destino.nombre, t.chrome.tuBilletera)}</b> ({shortAddress(r.destino.direccion)})
        </p>
        {esperando ? (
          <div style={{ margin: "8px 0 4px" }}>
            <Countdown r={r} presetId={vault.presetId} size="xl" />
          </div>
        ) : (
          <Cord at={1} tied={r.estado === "frenado" || r.estado === "anulado"} closed={r.estado === "enviado"} tone="on-nube" />
        )}
        {esperando && listo && (
          <Button variant="light" block onClick={enviar} busy={sending}>
            {t.retiro.enviarAhora}
          </Button>
        )}
        {esperando && puede && <HoldButton onDone={frenar} hint={r.simulado ? t.retiro.noFuiYo : undefined} />}
        {error ? (
          <div className="ma-note ma-note--on-azul">
            <ErrorInline error={error} />
          </div>
        ) : null}
      </section>
      {esperando && !listo && (
        <p className="ma-small ma-muted">
          {t.retiro.cuandoTermine}
        </p>
      )}
      {esperando && vault.rol === "duena" && !r.simulado && (
        <Link href="/app/home" className="ma-btn ma-btn--outline ma-btn--block">
          {t.retiro.fuiYo}
        </Link>
      )}
      {!esperando && (
        <Link href="/app/activity" className="ma-btn ma-btn--outline ma-btn--block">
          {t.retiro.verMovimientos}
        </Link>
      )}
    </div>
  );
}

function ErrorInline({ error }: { error: unknown }) {
  const copy = useAppDict().errores[vaultErrorCode(error)];
  return (
    <span role="alert">
      <b>{copy.titulo}</b> {copy.detalle}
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
