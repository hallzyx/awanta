"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Countdown } from "@/components/countdown";
import { Hourglass } from "@/components/brand";
import { IconCheck, IconHand, IconLock } from "@/components/icons";
import { InfoNote, Screen, Sheet, Skeleton, Spinner, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatHora, formatRemaining, formatUSDC, ult4 } from "@/lib/format";
import { useNow, useVault } from "@/lib/store";
import type { PendingWithdrawal } from "@/lib/types";

function RetiroView() {
  const { vault, loading } = useVault();
  const params = useSearchParams();
  const id = params.get("id");

  if (loading) {
    return (
      <Screen>
        <div aria-busy="true" className="grid justify-items-center gap-3">
          <span className="sr-only">{t.global.cargando}</span>
          <Skeleton className="h-16 w-16 rounded-full" />
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-40 w-full" />
        </div>
      </Screen>
    );
  }

  if (!vault) {
    return (
      <Screen>
        <p>{t.p4.ninguno}</p>
        <Link href="/app" className="btn btn-primary">
          {t.global.inicio}
        </Link>
      </Screen>
    );
  }

  const sorted = [...vault.retiros].sort((a, b) => a.saleEl.localeCompare(b.saleEl));
  const target = id ? vault.retiros.find((r) => r.id === id) : undefined;
  const activos = sorted.filter((r) => r.estado === "esperando");

  // Sin id y con varios en espera: lista ordenada por el que sale primero.
  if (!target && activos.length > 1) {
    return (
      <Screen>
        <h1 className="font-display text-2xl font-semibold">{t.p4.varios(activos.length)}</h1>
        <ul className="grid gap-3">
          {activos.map((r) => (
            <li key={r.id} className="card grid gap-2">
              <p className="num text-xl font-bold">{formatUSDC(r.monto)} USDC</p>
              <p className="text-tinta-700">
                {t.p4.destino(r.destino.nombre, ult4(r.destino.direccion))} · {t.p4.saleEn}{" "}
                <Countdown pedidoEl={r.pedidoEl} saleEl={r.saleEl} size="sm" />
              </p>
              <Link href={`/app/retiro?id=${r.id}`} className="btn btn-stop">
                {t.p4.frenar}
              </Link>
            </li>
          ))}
        </ul>
      </Screen>
    );
  }

  const wd = target ?? activos[0] ?? sorted.at(-1);
  if (!wd) {
    return (
      <Screen className="items-center justify-center text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-calma-100 text-calma-700">
          <IconCheck size={32} />
        </span>
        <h1 className="font-display text-2xl font-semibold">{t.p4.ninguno}</h1>
        <p className="text-tinta-700">{t.p4.ningunoSub}</p>
        <Link href="/app/panel" className="btn btn-primary mt-4">
          {t.global.miBaul}
        </Link>
      </Screen>
    );
  }
  return <Withdrawal key={wd.id} wd={wd} />;
}

function Withdrawal({ wd }: { wd: PendingWithdrawal }) {
  const { client } = useVault();
  const router = useRouter();
  const now = useNow(1000);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState<"frenar" | "enviar" | null>(null);
  const [error, setError] = useState(false);
  const [fuiYo, setFuiYo] = useState(false);

  const lista = wd.estado === "esperando" && now !== null && now >= new Date(wd.saleEl).getTime();
  const restante = formatRemaining(new Date(wd.saleEl).getTime() - (now ?? new Date(wd.pedidoEl).getTime())).short;

  const frenar = async () => {
    setBusy("frenar");
    setError(false);
    try {
      const r = await client.cancelWithdrawal(wd.id);
      router.push(`/app/recibo/${r.id}?tras=frenar`);
    } catch {
      setError(true);
      setBusy(null);
      setConfirm(false);
    }
  };

  const enviar = async () => {
    setBusy("enviar");
    try {
      const r = await client.executeWithdrawal(wd.id);
      router.push(`/app/recibo/${r.id}`);
    } catch {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <div className="grid justify-items-center gap-2 text-center">
        <span className="grid h-[72px] w-[72px] place-items-center rounded-full bg-espera-100">
          {wd.estado === "esperando" && !lista ? (
            <Hourglass size={44} duration={6} />
          ) : (
            <IconCheck size={32} className="text-calma-700" />
          )}
        </span>
        {wd.estado === "esperando" ? (
          <span className={`chip ${lista ? "chip-safe" : "chip-wait"}`}>{lista ? t.p4.listoSalir : t.p4.chip}</span>
        ) : wd.estado === "frenado" ? (
          <span className="chip chip-safe">
            <IconCheck size={14} strokeWidth={3} />
            {t.p4.frenado(wd.frenadoPor ?? "ti", wd.cerradoEl ? formatHora(new Date(wd.cerradoEl)) : "")}
          </span>
        ) : (
          <span className="chip chip-safe">
            <IconCheck size={14} strokeWidth={3} />
            {t.p4.enviado}
          </span>
        )}
        <h1 className="num text-3xl font-bold tracking-[-0.02em]">{formatUSDC(wd.monto)} USDC</h1>
        <p className="text-lg text-tinta-700">
          a <b className="text-tinta-900">{wd.destino.nombre}</b>{" "}
          <span className="num">(…{ult4(wd.destino.direccion)})</span>
        </p>
        {wd.pedidoPor === "desconocido" && wd.estado === "esperando" && (
          <p className="chip chip-wait">{t.p4.pedidoPorOtro}</p>
        )}
      </div>

      {wd.estado === "esperando" && !lista && (
        <>
          <Countdown pedidoEl={wd.pedidoEl} saleEl={wd.saleEl} />
          <p className="flex items-start gap-2.5 rounded-md bg-calma-50 px-3.5 py-3">
            <IconLock size={22} className="mt-0.5 shrink-0 text-calma-700" />
            {t.p4.calma}
          </p>
          {error && <InfoNote>{t.p4.err(restante)}</InfoNote>}
          {fuiYo && <InfoNote>{t.p4.fuiYoOk}</InfoNote>}
          <div className="mt-auto grid gap-3">
            <button
              type="button"
              className="btn btn-stop"
              onClick={() => setConfirm(true)}
              aria-busy={busy === "frenar"}
              disabled={busy === "frenar"}
            >
              {busy === "frenar" ? (
                <>
                  <Spinner /> {t.p4.frenando}
                </>
              ) : (
                <>
                  <IconHand size={20} /> {t.p4.frenar}
                </>
              )}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setFuiYo(true)}>
              {t.p4.fuiYo}
            </button>
            <p className="text-center text-xs text-tinta-500">{t.p4.fuiYoNota}</p>
            <p className="text-center text-xs font-semibold text-practica-700">{t.global.practicaEspera}</p>
            <Link href="/app/salvar" className="btn-link justify-center">
              {t.p4.aSalvoLink}
            </Link>
          </div>
        </>
      )}

      {lista && (
        <div className="mt-auto grid gap-3">
          <div className="rounded-lg border border-calma-100 bg-calma-50 p-4 text-center">
            <p className="font-semibold">{t.p4.listoSalir}</p>
            <p className="text-tinta-700">{t.p4.listoSalirSub}</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={enviar} disabled={busy !== null} aria-busy={busy === "enviar"}>
            {busy === "enviar" && <Spinner />}
            {t.p4.enviar}
          </button>
          <Link href="/app/salvar" className="btn-link justify-center">
            {t.p4.aSalvoLink}
          </Link>
        </div>
      )}

      {wd.estado !== "esperando" && (
        <div className="mt-auto grid gap-3">
          {wd.reciboId && (
            <Link href={`/app/recibo/${wd.reciboId}`} className="btn btn-primary">
              {t.p4.verRecibo}
            </Link>
          )}
          <Link href="/app/panel" className="btn btn-secondary">
            {t.global.miBaul}
          </Link>
        </div>
      )}

      <Sheet open={confirm} onClose={() => busy === null && setConfirm(false)} title={t.p4.confTitulo} dismissable={busy === null}>
        <p className="text-md text-tinta-700">{t.p4.confCuerpo(formatUSDC(wd.monto))}</p>
        <div className="mt-5 grid gap-3">
          <button type="button" className="btn btn-stop" onClick={frenar} disabled={busy !== null} aria-busy={busy === "frenar"}>
            {busy === "frenar" ? (
              <>
                <Spinner /> {t.p4.frenando}
              </>
            ) : (
              t.p4.confSi
            )}
          </button>
          {busy === "frenar" && <p className="text-center text-xs text-tinta-500">{t.global.confirmarApp}</p>}
          <button type="button" className="btn btn-secondary" onClick={() => setConfirm(false)} disabled={busy !== null}>
            {t.p4.confVolver}
          </button>
        </div>
      </Sheet>
    </Screen>
  );
}

export default function RetiroPage() {
  return (
    <>
      <TopBar back={{ href: "/app/panel", label: t.global.miBaul }} />
      <Suspense>
        <RetiroView />
      </Suspense>
    </>
  );
}
