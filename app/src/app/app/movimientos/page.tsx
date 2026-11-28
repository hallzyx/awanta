"use client";

// Movimientos: UNA tarea, ver qué pasó con tu plata. Arriba lo que espera (abre P4);
// debajo lo hecho, cada fila con su recibo (P6).

import Link from "next/link";
import { useBaul } from "@/components/app-shell";
import { Countdown } from "@/components/countdown";
import { IconChevron, IconHand, IconHourglass, IconIn, IconOut, IconReceipt, IconShield } from "@/components/icons";
import { Screen, Skeleton, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatFechaHora, formatUSDC } from "@/lib/format";
import { useNow } from "@/lib/store";
import type { ReceiptKind } from "@/lib/types";

const ICONO: Record<ReceiptKind, { Icon: typeof IconIn; cls: string; signo: string }> = {
  guardado: { Icon: IconIn, cls: "bg-calma-50 text-calma-700", signo: "+" },
  enviado: { Icon: IconOut, cls: "bg-arena-100 text-tinta-700", signo: "−" },
  frenado: { Icon: IconHand, cls: "bg-frenar-50 text-frenar-700", signo: "" },
  a_salvo: { Icon: IconShield, cls: "bg-calma-50 text-calma-700", signo: "−" },
  regla: { Icon: IconReceipt, cls: "bg-arena-100 text-tinta-700", signo: "" },
};

export default function MovimientosPage() {
  const { vault, loading } = useBaul();
  const now = useNow(1000);

  if (loading || !vault) {
    return (
      <>
        <TopBar title={t.movs.titulo} h1 />
        <Screen>
          <div aria-busy="true" className="grid gap-3 pt-2">
            <span className="sr-only">{t.global.cargando}</span>
            <Skeleton className="h-20" />
            <Skeleton className="h-40" />
          </div>
        </Screen>
      </>
    );
  }

  const esperando = vault.retiros
    .filter((r) => r.estado === "esperando")
    .sort((a, b) => a.saleEl.localeCompare(b.saleEl));
  const recibos = [...vault.recibos].sort((a, b) => b.creadoEl.localeCompare(a.creadoEl));

  return (
    <>
      <TopBar title={t.movs.titulo} h1 />
      <Screen className="gap-6">
        {esperando.length > 0 && (
          <section aria-labelledby="m-espera" className="grid gap-2">
            <h2 id="m-espera" className="text-sm font-bold text-espera-txt">
              {t.movs.enEspera}
            </h2>
            <ul className="grid gap-2">
              {esperando.map((r) => {
                const lista = now !== null && now >= new Date(r.saleEl).getTime();
                return (
                  <li key={r.id}>
                    <Link
                      href={`/app/retiro?id=${r.id}`}
                      className="tarjeta-toque flex min-h-[72px] items-center gap-3 rounded-card-sm border border-espera-400/40 bg-espera-100 px-4 py-3"
                    >
                      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-espera-300 text-tinta-900">
                        <IconHourglass size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="num block">{t.p3.pendiente(formatUSDC(r.monto))}</b>
                        <span className="text-sm text-tinta-700">
                          {lista ? (
                            t.movs.lista(r.destino.nombre)
                          ) : (
                            <>
                              {t.p4.saleEn} <Countdown pedidoEl={r.pedidoEl} saleEl={r.saleEl} size="sm" /> · a {r.destino.nombre}
                            </>
                          )}
                        </span>
                      </span>
                      <IconChevron size={20} className="shrink-0 text-tinta-700" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="m-hechos" className="grid gap-2">
          <h2 id="m-hechos" className="text-sm font-bold text-tinta-700">
            {t.movs.hechos}
          </h2>
          {recibos.length === 0 ? (
            <div className="card">
              <p className="font-semibold">{t.movs.vacio}</p>
              <p className="text-tinta-700">{t.movs.vacioSub}</p>
            </div>
          ) : (
            <ul className="card divide-y divide-arena-200 p-0">
              {recibos.map((r) => {
                const { Icon, cls, signo } = ICONO[r.tipo];
                return (
                  <li key={r.id}>
                    <Link href={`/app/recibo/${r.id}`} className="flex min-h-[68px] items-center gap-3 px-4 py-3 hover:bg-arena-50">
                      <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${cls}`}>
                        <Icon size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{t.p6.tipo[r.tipo]}</span>
                        <span className="text-xs text-tinta-600">{formatFechaHora(new Date(r.creadoEl))}</span>
                      </span>
                      <span className={`num whitespace-nowrap font-semibold ${r.tipo === "frenado" ? "text-tinta-600 line-through decoration-frenar-600/70" : ""}`}>
                        {signo}
                        {formatUSDC(r.monto)}
                      </span>
                      <IconChevron size={18} className="shrink-0 text-tinta-600" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </Screen>
    </>
  );
}
