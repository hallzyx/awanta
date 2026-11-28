"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AwantaLogo } from "@/components/brand";
import { IconCheck, IconCopy, IconExternal, IconInfo, IconShare } from "@/components/icons";
import { Screen, Skeleton, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatFechaHora, formatUSDC, ult4 } from "@/lib/format";
import { useVault } from "@/lib/store";
import type { Receipt, ReceiptRow } from "@/lib/types";

function rowsFor(r: Receipt): ReceiptRow[] {
  const dest = r.destino ? `${r.destino.nombre} (…${ult4(r.destino.direccion)})` : undefined;
  const cuando = formatFechaHora(new Date(r.creadoEl));
  const pedido = r.pedidoEl ? formatFechaHora(new Date(r.pedidoEl)) : undefined;
  switch (r.tipo) {
    case "frenado":
      return [
        ...(dest ? [{ label: t.p6.ibaA, value: dest }] : []),
        ...(pedido ? [{ label: t.p6.pedido, value: pedido }] : []),
        { label: t.p6.frenado, value: cuando },
        ...(r.quien ? [{ label: t.p6.quienFreno, value: r.quien }] : []),
      ];
    case "enviado":
    case "a_salvo":
      return [
        ...(dest ? [{ label: t.p6.destino, value: dest }] : []),
        ...(pedido ? [{ label: t.p6.pedido, value: pedido }] : []),
        { label: t.p6.enviadoEl, value: cuando },
        ...(r.quien ? [{ label: r.tipo === "enviado" ? t.p6.quienPidio : t.p6.quien, value: r.quien }] : []),
      ];
    default:
      return [
        { label: t.p6.guardadoEl, value: cuando },
        ...(r.quien ? [{ label: t.p6.quien, value: r.quien }] : []),
      ];
  }
}

function ReceiptView() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const publico = params.get("ver") === "publico";
  const trasFrenar = params.get("tras") === "frenar";
  const { client, loading: vaultLoading } = useVault();
  const [state, setState] = useState<{ loading: boolean; receipt: Receipt | null }>({ loading: true, receipt: null });
  const [copied, setCopied] = useState<"codigo" | "enlace" | null>(null);

  useEffect(() => {
    if (vaultLoading) return;
    let alive = true;
    client.getReceipt(decodeURIComponent(id)).then((receipt) => {
      if (alive) setState({ loading: false, receipt });
    });
    return () => {
      alive = false;
    };
  }, [client, id, vaultLoading]);

  if (state.loading) {
    return (
      <Screen>
        <div aria-busy="true" className="card grid justify-items-center gap-3 py-8">
          <Skeleton className="h-[88px] w-[88px] rounded-full" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-8 w-32" />
          <p className="text-tinta-700">{t.p6.cargando}</p>
        </div>
      </Screen>
    );
  }

  const r = state.receipt;
  if (!r) {
    return (
      <Screen>
        <div className="card grid gap-3">
          <p className="flex items-start gap-2 font-semibold">
            <IconInfo size={20} className="mt-0.5 shrink-0" />
            {t.p6.noEncontrado}
          </p>
          <p className="text-tinta-700">{t.p6.noEncontradoSub}</p>
        </div>
        <Link href="/app" className="btn btn-primary">
          {t.global.inicio}
        </Link>
      </Screen>
    );
  }

  const url = typeof window !== "undefined" ? `${window.location.origin}/app/recibo/${r.id}?ver=publico` : "";
  const shareText = t.p6.compartirTexto[r.tipo](formatUSDC(r.monto));
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  const share = async () => {
    if (canShare) {
      try {
        await navigator.share({ title: t.p6.tipo[r.tipo], text: shareText, url });
        return;
      } catch {
        /* la persona cerró el menú: no es un error */
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${url}`);
      setCopied("enlace");
    } catch {}
  };

  return (
    <Screen>
      <article aria-labelledby="recibo-titulo" className="animate-rise">
        <div className="overflow-hidden rounded-t-lg bg-white shadow-2">
          <p className="bg-practica-100 px-4 py-2 text-center text-xs font-semibold text-practica-700">{t.p6.sello}</p>
          <div className="grid justify-items-center gap-2 px-5 pb-4 pt-6 text-center">
            <span className="grid h-[88px] w-[88px] animate-pop place-items-center rounded-full bg-calma-700 text-white">
              <IconCheck size={44} strokeWidth={2.6} />
            </span>
            <h1 id="recibo-titulo" className="font-display text-2xl font-semibold">
              {t.p6.tipo[r.tipo]}
            </h1>
            <p className="num text-3xl font-bold tracking-[-0.02em]">{formatUSDC(r.monto)} USDC</p>
          </div>
          <dl className="mx-5 grid gap-2.5 border-t border-dashed border-arena-200 py-4">
            {rowsFor(r).map((row) => (
              <div key={row.label} className="flex justify-between gap-4">
                <dt className="text-tinta-700">{row.label}</dt>
                <dd className="num text-right font-semibold">{row.value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4">
              <dt className="text-tinta-700">{t.p6.codigo}</dt>
              <dd className="flex items-center gap-1">
                <span className="num whitespace-nowrap font-mono text-sm font-semibold">
                  …{r.id.slice(-6)}
                </span>
                {!publico && (
                  <button
                    type="button"
                    className="inline-flex min-h-touch items-center gap-1 rounded-md px-2 font-semibold text-calma-700 hover:bg-calma-50"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(r.id);
                        setCopied("codigo");
                      } catch {}
                    }}
                  >
                    <IconCopy size={16} />
                    {copied === "codigo" ? t.p6.copiado : t.p6.copiar}
                  </button>
                )}
              </dd>
            </div>
          </dl>

          {!publico && (
            <div className="grid gap-3 border-t border-dashed border-arena-200 px-5 py-4">
              <button type="button" className="btn btn-primary" onClick={share}>
                <IconShare size={20} />
                {copied === "enlace" ? t.p6.enlaceCopiado : canShare ? t.p6.compartir : t.p6.copiarEnlace}
              </button>
              {r.firma ? (
                <a
                  className="btn-link justify-center"
                  href={`https://explorer.solana.com/tx/${r.firma}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.p6.prueba} <IconExternal size={16} />
                </a>
              ) : (
                <p className="flex items-start gap-2 rounded-md bg-practica-100 p-3 text-xs text-practica-700">
                  <IconInfo size={18} className="shrink-0" />
                  {t.p6.pruebaSimulada}
                </p>
              )}
              <p className="text-xs text-tinta-500">{t.p6.pruebaNota}</p>
            </div>
          )}
          {publico && (
            <div className="grid justify-items-center gap-1 border-t border-dashed border-arena-200 px-5 py-4 text-center">
              <AwantaLogo size={24} />
              <p className="text-xs text-tinta-500">{t.p6.publicoPie}</p>
            </div>
          )}
        </div>
        <div className="receipt-edge" aria-hidden="true" />
      </article>

      {!publico && trasFrenar && (
        <div className="grid gap-2 rounded-lg border border-arena-200 bg-arena-100 p-4">
          <p>{t.p6.postFrenar}</p>
          <Link href="/app/salvar" className="btn-link">
            {t.p6.postFrenarCta}
          </Link>
        </div>
      )}

      {!publico && (
        <Link href="/app/panel" className="btn btn-secondary mt-2">
          {t.p6.volver}
        </Link>
      )}
    </Screen>
  );
}

export default function ReciboPage() {
  return (
    <>
      <TopBar back={{ href: "/app/panel", label: t.global.miBaul }} />
      <Suspense>
        <ReceiptView />
      </Suspense>
    </>
  );
}
