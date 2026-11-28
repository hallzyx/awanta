"use client";

// Inicio (antes P3 Panel): UNA tarea, ver cómo está tu baúl.
// Saldo · «Puedes sacar hoy» (que es también lo peor que puede pasar hoy) · UNA tarjeta de estado
// («todo tranquilo» o el retiro en espera con «No fui yo, frenar») · Recibir / Sacar.
// Lo demás vive en su pestaña: Movimientos, Seguridad y Más (05-app-movil.md).

import Link from "next/link";
import { useState } from "react";
import { useBaul } from "@/components/app-shell";
import { Countdown } from "@/components/countdown";
import { FrenarSheet } from "@/components/frenar";
import { IconCheck, IconChevron, IconHand, IconHourglass, IconIn, IconLock, IconOut } from "@/components/icons";
import { InfoNote, Screen, Skeleton, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatHora, formatRemaining, formatUSDC, ult4 } from "@/lib/format";
import { PRESETS } from "@/lib/mock";
import { useNow } from "@/lib/store";
import type { PendingWithdrawal, VaultState } from "@/lib/types";
import { disponibleHoy } from "@/lib/vault";

export default function InicioPage() {
  const { vault, loading } = useBaul();
  const now = useNow(1000);

  if (loading || !vault) {
    return (
      <>
        <TopBar brand title={t.global.miBaul} h1 />
        <Screen>
          <div aria-busy="true" className="grid gap-4 pt-2">
            <span className="sr-only">{t.global.cargando}</span>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-12 w-56" />
            <Skeleton className="h-28" />
            <Skeleton className="h-32" />
          </div>
        </Screen>
      </>
    );
  }

  const preset = PRESETS[vault.presetId];
  const hoy = disponibleHoy(vault, now ?? new Date(vault.ventanaInicio).getTime());
  const limiteUsado = hoy === 0 && vault.saldo > 0 && vault.gastadoHoy > 0;
  const esperando = vault.retiros
    .filter((r) => r.estado === "esperando")
    .sort((a, b) => a.saleEl.localeCompare(b.saleEl));
  // Primero el que pidió otra persona (es el que más importa frenar); luego el que sale antes.
  const foco = esperando.find((r) => r.pedidoPor === "desconocido") ?? esperando[0];

  return (
    <>
      <TopBar brand title={t.global.miBaul} h1 />
      <Screen className="gap-5">
        <section aria-labelledby="saldo" className="pt-1">
          <h2 id="saldo" className="font-medium text-tinta-700">
            {t.p3.saldoLabel}
          </h2>
          <p className="num saldo text-[3.25rem] leading-[1]">
            {formatUSDC(vault.saldo, { decimals: true })}{" "}
            <span className="font-ui text-lg font-semibold tracking-normal text-tinta-700">USDC</span>
          </p>
          <p className="text-xs text-tinta-600">{t.p3.saldoSub(preset.nombre)}</p>
        </section>

        {vault.saldo === 0 && esperando.length === 0 ? (
          <div className="card grid gap-3">
            <p>{t.p3.vacio}</p>
            <Link href="/app/recibir" className="btn btn-primary">
              {t.p3.vacioCta}
            </Link>
          </div>
        ) : (
          <>
            {/* «Puedes sacar hoy» y «Lo peor que puede pasar hoy» eran el mismo número: una sola línea de comprobante */}
            <section aria-labelledby="hoy" className="rounded-card-sm bg-recibo-bg px-5 py-1 shadow-soft">
              <hr className="recibo-regla-doble mt-3" />
              <div className="flex items-baseline justify-between gap-3 py-2 font-recibo">
                <h2 id="hoy" className="text-[13px] font-bold leading-snug tracking-[0.05em]">
                  {t.inicio.hoyLinea}
                </h2>
                <p className="num whitespace-nowrap text-[30px] font-bold leading-none tracking-[-0.03em] text-calma-700">
                  {formatUSDC(hoy, { decimals: true })}
                  <small className="ml-1 text-[13px] tracking-normal">USDC</small>
                </p>
              </div>
              <hr className="recibo-regla-doble" />
              <p className="flex items-start gap-2 py-3 text-[15px] text-tinta-700">
                <IconLock size={18} className="mt-0.5 shrink-0 text-calma-700" />
                {t.p3.peorCaso(formatUSDC(hoy))}
              </p>
            </section>
            {limiteUsado && <InfoNote>{t.p3.limiteUsado(formatUSDC(preset.limiteDiario), `${preset.esperaHoras} h`)}</InfoNote>}

            {foco ? <EnEspera wd={foco} otros={esperando.length - 1} now={now} /> : <Tranquilo vault={vault} />}
          </>
        )}

        <nav aria-label={t.inicio.acciones} className="mt-auto grid grid-cols-2 gap-3 pt-1">
          <Accion href="/app/recibir" icon={<IconIn />} label={t.p3.recibir} />
          <Accion href="/app/sacar" icon={<IconOut />} label={t.p3.sacar} />
        </nav>
      </Screen>
    </>
  );
}

/** La tarjeta de estado cuando hay un retiro en espera: el aviso es lo primero, el freno a un toque. */
function EnEspera({ wd, otros, now }: { wd: PendingWithdrawal; otros: number; now: number | null }) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  const lista = now !== null && now >= new Date(wd.saleEl).getTime();
  const intruso = wd.pedidoPor === "desconocido";

  return (
    <section
      aria-labelledby="estado"
      role={intruso ? "alert" : undefined}
      className={`estado grid gap-4 rounded-card-sm border p-5 ${
        lista ? "border-calma-100 bg-calma-50" : "border-espera-400/40 bg-espera-100"
      }`}
    >
      <Link href={`/app/retiro?id=${wd.id}`} className="-m-1 flex items-start gap-3 rounded-md p-1">
        <span
          aria-hidden="true"
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${lista ? "bg-calma-100 text-calma-700" : "bg-espera-300 text-tinta-900"}`}
        >
          {lista ? <IconCheck size={22} strokeWidth={2.6} /> : <IconHourglass size={22} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="estado" className="num text-lg font-bold leading-tight text-tinta-900">
            {lista ? t.inicio.yaPuede(formatUSDC(wd.monto)) : t.inicio.enEspera(formatUSDC(wd.monto))}
          </h2>
          <span className="block text-[15px] text-tinta-700">
            {t.inicio.destino(wd.destino.nombre, ult4(wd.destino.direccion))}
          </span>
          {!lista && (
            <span className="block text-[15px] font-semibold text-espera-txt">
              {t.inicio.sale} <Countdown pedidoEl={wd.pedidoEl} saleEl={wd.saleEl} size="sm" /> · {formatHora(new Date(wd.saleEl))}
            </span>
          )}
          {intruso && !lista && <span className="chip chip-wait mt-2 bg-white/70">{t.p4.pedidoPorOtro}</span>}
        </div>
        <span className="sr-only">{t.inicio.verDetalle}</span>
        <IconChevron size={20} className="mt-3 shrink-0 text-tinta-700" />
      </Link>

      {error && <InfoNote>{t.p4.err(formatRemaining(new Date(wd.saleEl).getTime() - (now ?? new Date(wd.pedidoEl).getTime())).short)}</InfoNote>}

      {lista ? (
        <Link href={`/app/retiro?id=${wd.id}`} className="btn btn-primary">
          {t.inicio.revisar}
        </Link>
      ) : (
        <button type="button" className="btn btn-stop" onClick={() => setConfirm(true)}>
          <IconHand size={20} /> {t.p4.frenar}
        </button>
      )}

      {otros > 0 && (
        <Link href="/app/movimientos" className="btn-link -my-2 justify-center text-tinta-900">
          {t.inicio.otros(otros)}
        </Link>
      )}

      <FrenarSheet wd={wd} open={confirm} onClose={() => setConfirm(false)} onError={() => setError(true)} />
    </section>
  );
}

/** La tarjeta de estado cuando no hay nada esperando. La salida de emergencia queda a un toque. */
function Tranquilo({ vault }: { vault: VaultState }) {
  return (
    <section aria-labelledby="estado" className="estado grid gap-3 rounded-card-sm border border-calma-100 bg-calma-50 px-5 pb-2 pt-5">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-calma-100 text-calma-700">
          <IconCheck size={22} strokeWidth={2.6} />
        </span>
        <div>
          <h2 id="estado" className="text-lg font-bold leading-tight">
            {t.inicio.tranquilo}
          </h2>
          <p className="text-[15px] text-tinta-700">
            {vault.alertas.telegram ? t.inicio.tranquiloSub : t.inicio.tranquiloSubPantalla}
          </p>
        </div>
      </div>
      <Link href="/app/salvar" className="btn-link border-t border-calma-100 text-[15px] text-frenar-700">
        {t.inicio.salvarLink}
      </Link>
    </section>
  );
}

function Accion({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="tarjeta-toque flex min-h-[76px] items-center justify-center gap-3 rounded-card-sm border border-arena-200/70 bg-white px-3 text-[17px] font-bold shadow-soft"
    >
      <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-calma-50 text-calma-700">
        {icon}
      </span>
      {label}
    </Link>
  );
}
