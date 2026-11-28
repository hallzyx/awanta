"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Countdown } from "@/components/countdown";
import { HoldButton } from "@/components/hold-button";
import { IconCheck, IconLock } from "@/components/icons";
import { DestAvatar, InfoNote, Screen, Sheet, Skeleton, Spinner, TopBar } from "@/components/ui";
import { Numero } from "@/components/wincha";
import { AwantaSymbol } from "@/components/brand";
import { t } from "@/copy/es-PE";
import { formatFechaCorta, formatUSDC, ult4 } from "@/lib/format";
import { useVault } from "@/lib/store";
import type { Receipt } from "@/lib/types";

export default function SalvarPage() {
  const { vault, loading, client } = useVault();
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "enviando" | "ok" | "err">("idle");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [alt, setAlt] = useState(false);
  const [otra, setOtra] = useState(false);
  const [frenando, setFrenando] = useState(false);

  const secure = async () => {
    setAlt(false);
    setPhase("enviando");
    try {
      const r = await client.secureAll();
      setReceipt(r);
      setPhase("ok");
    } catch {
      setPhase("err");
    }
  };

  if (loading) {
    return (
      <>
        <TopBar back={{ href: "/app/inicio", label: t.nav.inicio, historial: true }} />
        <Screen>
          <Skeleton className="mx-auto h-28 w-28 rounded-full" />
          <Skeleton className="h-40" />
        </Screen>
      </>
    );
  }

  // ----- Éxito -----
  if (phase === "ok" && receipt) {
    return (
      <>
        <TopBar back={{ href: "/app/inicio", label: t.nav.inicio, historial: true }} />
        <Screen className="text-center">
          <div role="status" className="mt-8 grid justify-items-center gap-3">
            <span className="grid h-[88px] w-[88px] animate-pop place-items-center rounded-t-full rounded-b-xl bg-calma-700 text-white">
              <IconCheck size={44} strokeWidth={2.6} />
            </span>
            <h1 className="titular titular-app">
              {t.p5.ok(formatUSDC(receipt.monto), receipt.destino?.nombre ?? "")}
            </h1>
            <p className="text-md text-tinta-700">{t.p5.okSub}</p>
          </div>
          <Link href={`/app/recibo/${receipt.id}`} className="btn btn-primary mt-6">
            {t.p5.okRecibo}
          </Link>
          <section aria-labelledby="ahora" className="card mt-2 text-left">
            <h2 id="ahora" className="font-semibold">
              {t.p5.ahoraTitulo}
            </h2>
            <ol className="mt-2 grid gap-2">
              {t.p5.ahora.map((a, i) => (
                <li key={a} className="flex items-center gap-3">
                  <Numero n={i + 1} tono="calma" size="sm" />
                  {a}
                </li>
              ))}
            </ol>
          </section>
        </Screen>
      </>
    );
  }

  if (!vault) {
    return (
      <>
        <TopBar back={{ href: "/app", label: t.nav.inicio }} />
        <Screen>
          <InfoNote>{t.p5.vacio}</InfoNote>
        </Screen>
      </>
    );
  }

  const pendiente = vault.retiros
    .filter((r) => r.estado === "esperando")
    .sort((a, b) => a.saleEl.localeCompare(b.saleEl))[0];
  const fecha = formatFechaCorta(new Date(vault.rescate.registradaEl));
  const u4 = ult4(vault.rescate.direccion);

  const frenarRetiro = async () => {
    if (!pendiente) return;
    setFrenando(true);
    const r = await client.cancelWithdrawal(pendiente.id);
    router.replace(`/app/recibo/${r.id}?tras=frenar`);
  };

  return (
    <>
      <TopBar back={{ href: "/app/inicio", label: t.nav.inicio, historial: true }} />
      <Screen className="gap-5">
        {/* La tapa con el «Respira»: lo primero es calma, no alarma */}
        <div className="tapa tapa-cierra grid justify-items-center gap-3 px-6 pb-6 pt-8">
          <span aria-hidden="true">
            <AwantaSymbol size={52} />
          </span>
          <h1 className="titular titular-app text-center">{t.p5.titulo}</h1>
        </div>

        {vault.saldo <= 0 ? (
          <InfoNote>{t.p5.vacio}</InfoNote>
        ) : (
          <>
            {pendiente && (
              <div className="card grid gap-2.5">
                <p className="text-[17px] font-semibold">{t.p5.soloFrenar}</p>
                <p className="num text-[15px] text-tinta-700">
                  {formatUSDC(pendiente.monto)} USDC a {pendiente.destino.nombre} · {t.p4.saleEn.toLowerCase()}{" "}
                  <Countdown pedidoEl={pendiente.pedidoEl} saleEl={pendiente.saleEl} size="sm" />
                </p>
                <button type="button" className="btn btn-stop-soft" onClick={frenarRetiro} disabled={frenando} aria-busy={frenando}>
                  {frenando ? (
                    <>
                      <Spinner /> {t.p4.frenando}
                    </>
                  ) : (
                    t.p5.soloFrenarCta
                  )}
                </button>
              </div>
            )}

            {pendiente && (
              <p className="flex items-center gap-3 text-xs text-tinta-500 before:h-px before:flex-1 before:bg-arena-200 after:h-px after:flex-1 after:bg-arena-200">
                {t.p5.separador}
              </p>
            )}

            <div className="tarjeta grid gap-3 rounded-card-sm p-5">
              <div className="flex items-center gap-3">
                <DestAvatar name={vault.rescate.nombre} />
                <p className="text-lg font-bold">
                  {vault.rescate.nombre} <span className="num font-medium text-tinta-700">(…{u4})</span>
                </p>
              </div>
              <p>{t.p5.destinoTexto(vault.rescate.nombre, u4, fecha)}</p>
              <p className="flex items-center gap-2 text-xs font-semibold text-tinta-900">
                <IconLock size={16} />
                <span className="num">{t.p5.monto(formatUSDC(vault.saldo))}</span>
              </p>
            </div>

            {phase === "err" && <InfoNote>{t.p5.err}</InfoNote>}

            <div className="mt-1">
              {phase === "enviando" ? (
                <div className="btn hold-tapa text-lg" role="status" aria-busy="true">
                  <Spinner /> {t.p5.enviando}
                </div>
              ) : (
                <HoldButton onComplete={secure} onAlternative={() => setAlt(true)} />
              )}
            </div>

            <button type="button" className="btn-link justify-center" onClick={() => setOtra(true)}>
              {t.p5.otraPersonaLink}
            </button>
          </>
        )}

        <Sheet open={otra} onClose={() => setOtra(false)} title={t.p5.otraPersonaLink}>
          <p className="text-md text-tinta-700">{t.p5.otraPersonaTexto}</p>
          <button type="button" className="btn btn-primary mt-5" onClick={() => setOtra(false)}>
            {t.global.entendido}
          </button>
        </Sheet>

        <Sheet open={alt} onClose={() => setAlt(false)} title={t.p5.altTitulo}>
          <p className="text-md">{t.p5.destinoTexto(vault.rescate.nombre, u4, fecha)}</p>
          <p className="mt-2 font-semibold text-calma-700">{t.p5.monto(formatUSDC(vault.saldo))}</p>
          <div className="mt-5 grid gap-3">
            <button type="button" className="btn btn-primary" onClick={secure}>
              {t.p5.altSi}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setAlt(false)}>
              {t.p4.confVolver}
            </button>
          </div>
        </Sheet>
      </Screen>
    </>
  );
}
