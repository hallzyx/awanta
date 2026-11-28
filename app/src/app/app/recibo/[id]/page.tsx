"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { IconCheck, IconCopy, IconExternal, IconInfo, IconShare } from "@/components/icons";
import { quienSello, Recibo, ReciboBarras, ReciboFila, ReciboRegla, Sello } from "@/components/recibo";
import { Screen, Skeleton, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatFechaCorta, formatFechaHora, formatHora, formatUSDC, ult4 } from "@/lib/format";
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

  // El recibo público lo abre alguien sin la app: sin barra inferior.
  useEffect(() => {
    if (!publico) return;
    document.documentElement.dataset.publico = "true";
    return () => {
      delete document.documentElement.dataset.publico;
    };
  }, [publico]);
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
          {t.nav.inicio}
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

  const creado = new Date(r.creadoEl);
  const sello = r.tipo === "frenado" ? { hora: formatHora(creado).toUpperCase(), quien: quienSello(r.quien), cae: true } : undefined;

  return (
    <Screen>
      <Recibo
        encabezado={t.p6.encabezado}
        meta={[`${t.p6.codigoCorto} …${r.id.slice(-6).toUpperCase()}`, formatFechaCorta(creado).toUpperCase()]}
        labelledBy="recibo-titulo"
        className="animate-rise"
      >
        <div className="flex items-center gap-3">
          {r.tipo !== "frenado" && (
            <span className="grid h-11 w-11 shrink-0 animate-pop place-items-center rounded-t-full rounded-b-md bg-calma-700 text-white" aria-hidden="true">
              <IconCheck size={24} strokeWidth={2.8} />
            </span>
          )}
          <h1 id="recibo-titulo" className={`font-display text-[1.875rem] font-bold leading-[1.05] ${r.tipo === "frenado" ? "text-tinta-900" : "text-calma-700"}`}>
            {t.p6.tipo[r.tipo]}
          </h1>
        </div>
        <p className="num saldo mt-2 text-[2.75rem] leading-none">
          {formatUSDC(r.monto, { decimals: true })}
          <small className="ml-1.5 font-ui text-[15px] font-bold tracking-normal">USDC</small>
        </p>

        {sello ? <Sello {...sello} /> : <ReciboRegla />}
        <dl>
          {rowsFor(r).map((row) => (
            <ReciboFila key={row.label} as="div" label={row.label} value={row.value} />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-x-2 py-1 font-recibo text-[15px] sm:text-[16px]">
            <dt>{t.p6.codigo}</dt>
            <dd className="flex items-center gap-1">
              <span className="num whitespace-nowrap font-bold">…{r.id.slice(-6)}</span>
              {!publico && (
                <button
                  type="button"
                  className="inline-flex min-h-touch items-center gap-1 rounded-md px-2 font-ui font-semibold text-tinta-900 underline underline-offset-[3px] hover:bg-arena-100"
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

        {/* El rótulo de Modo práctica se imprime como una línea del recibo (y va como píldora arriba) */}
        <hr className="recibo-regla-doble mb-2.5 mt-4" />
        <p className="text-center font-recibo text-[13px] font-semibold tracking-[0.05em] text-practica-700">
          {t.p6.sello.toUpperCase()}
        </p>
        <hr className="recibo-regla-doble mb-4 mt-2.5" />

        {!publico && (
          <div className="grid gap-3">
            <button type="button" className="btn btn-tinta" onClick={share}>
              <IconShare size={20} />
              {copied === "enlace" ? t.p6.enlaceCopiado : canShare ? t.p6.compartir : t.p6.copiarEnlace}
            </button>
            {r.firma ? (
              <a
                className="btn btn-linea"
                href={`https://explorer.solana.com/tx/${r.firma}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.p6.prueba} <IconExternal size={16} />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            ) : (
              <p className="flex items-center justify-center gap-2 text-center text-xs font-semibold text-practica-700">
                <IconInfo size={16} className="shrink-0" />
                {t.p6.pruebaSimulada}
              </p>
            )}
            {r.firma && <p className="text-xs text-recibo-gris">{t.p6.pruebaNota}</p>}
          </div>
        )}
        <p className="mt-5 text-center font-recibo text-[12px] leading-relaxed tracking-[0.05em] text-recibo-gris">
          {t.p6.pie}
        </p>
        <ReciboBarras />
      </Recibo>

      {!publico && trasFrenar && (
        <div className="grid gap-2 rounded-lg border border-arena-200 bg-arena-100 p-4">
          <p>{t.p6.postFrenar}</p>
          <Link href="/app/salvar" className="btn-link">
            {t.p6.postFrenarCta}
          </Link>
        </div>
      )}

    </Screen>
  );
}

export default function ReciboPage() {
  return (
    <Suspense>
      <ReciboConEncabezado />
    </Suspense>
  );
}

/** Detalle de un movimiento: vuelve a Movimientos. La versión pública no tiene a dónde volver. */
function ReciboConEncabezado() {
  const publico = useSearchParams().get("ver") === "publico";
  return (
    <>
      {publico ? <TopBar brand /> : <TopBar back={{ href: "/app/movimientos", label: t.nav.movimientos }} />}
      <ReceiptView />
    </>
  );
}
