"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Countdown } from "@/components/countdown";
import {
  IconBell,
  IconCheck,
  IconChevron,
  IconCopy,
  IconHourglass,
  IconIn,
  IconLock,
  IconOut,
  IconShield,
  IconSwap,
  IconUser,
} from "@/components/icons";
import { InfoNote, Screen, Sheet, Skeleton, Spinner, TopBar } from "@/components/ui";
import { Wincha } from "@/components/wincha";
import { t } from "@/copy/es-PE";
import { formatFechaHora, formatHoraSalida, formatUSDC, ult4 } from "@/lib/format";
import { MOCK_ADDRESSES, PRESETS } from "@/lib/mock";
import { useNow, useVault } from "@/lib/store";
import { disponibleHoy } from "@/lib/vault";

export default function PanelPage() {
  const { vault, loading, client, wallet } = useVault();
  const router = useRouter();
  const now = useNow(1000);
  const [recibir, setRecibir] = useState(false);
  const [simBusy, setSimBusy] = useState(false);

  useEffect(() => {
    if (!loading && !vault) router.replace("/app");
  }, [loading, vault, router]);

  if (loading || !vault) {
    return (
      <>
        <TopBar title={t.global.miBaul} />
        <Screen>
          <div aria-busy="true" className="grid gap-3">
            <span className="sr-only">{t.global.cargando}</span>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-12 w-56" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
            <Skeleton className="h-20" />
          </div>
        </Screen>
      </>
    );
  }

  const preset = PRESETS[vault.presetId];
  const hoy = disponibleHoy(vault, now ?? new Date(vault.ventanaInicio).getTime());
  const esperando = vault.retiros
    .filter((r) => r.estado === "esperando")
    .sort((a, b) => a.saleEl.localeCompare(b.saleEl));
  const intruso = esperando.find((r) => r.pedidoPor === "desconocido");
  const limiteUsado = hoy === 0 && vault.saldo > 0 && vault.gastadoHoy > 0;

  const simular = async () => {
    setSimBusy(true);
    try {
      await client.simulateIntruder();
    } finally {
      setSimBusy(false);
    }
  };

  return (
    <>
      <TopBar title={t.global.miBaul} />
      <Screen className="gap-5">
        <section aria-labelledby="saldo" className="pt-2">
          <h1 id="saldo" className="font-medium text-tinta-700">
            {t.p3.saldoLabel}
          </h1>
          <p className="num saldo text-[3.25rem] leading-[1] sm:text-[3.5rem]">
            {formatUSDC(vault.saldo, { decimals: true })}{" "}
            <span className="font-ui text-lg font-semibold tracking-normal text-tinta-700">USDC</span>
          </p>
          <p className="text-xs text-tinta-500">{t.p3.saldoSub(preset.nombre)}</p>
        </section>

        {/* Alerta de retiro pedido por otra persona: role=alert solo aquí */}
        {intruso && (
          <div role="alert" className="grid gap-3 rounded-card-sm border border-espera-400/40 bg-espera-100 p-5">
            <p className="flex items-start gap-2 text-tinta-900">
              <IconHourglass size={22} className="mt-0.5 shrink-0 text-espera-700" />
              <span>
                {t.p3.alertaRetiro(
                  formatUSDC(intruso.monto),
                  intruso.destino.nombre,
                  ult4(intruso.destino.direccion),
                  formatHoraSalida(new Date(intruso.saleEl)),
                )}
              </span>
            </p>
            <Link href={`/app/retiro?id=${intruso.id}`} className="btn btn-stop">
              {t.p3.alertaFrenar}
            </Link>
          </div>
        )}

        {vault.saldo === 0 ? (
          <div className="card grid gap-3">
            <p>{t.p3.vacio}</p>
            <button type="button" className="btn btn-primary" onClick={() => setRecibir(true)}>
              {t.p3.vacioCta}
            </button>
          </div>
        ) : (
          <>
            {/* Tarjetas de dato: la cifra grande lleva el color de su significado (calma = sale, ámbar = espera) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="card p-4">
                <p className="text-xs text-tinta-700">{t.p3.hoyLabel}</p>
                <p className="num saldo mt-1 text-[30px] leading-none text-calma-700">
                  {formatUSDC(hoy)} <span className="font-ui text-[15px] font-semibold tracking-normal">USDC</span>
                </p>
                <span aria-hidden="true" className="mt-3 block h-[10px] w-1/3 rounded-full bg-calma-700" />
              </div>
              <div className="card p-4">
                <p className="text-xs text-tinta-700">{t.p3.esperaLabel}</p>
                <p className="num saldo mt-1 text-[30px] leading-none text-espera-700">{preset.esperaHoras} h</p>
                <Wincha horas={preset.esperaHoras} className="mt-1" />
                <p className="mt-1 text-xs text-practica-700">{t.p3.esperaPractica}</p>
              </div>
            </div>

            {/* «Lo peor que puede pasar hoy» como línea de comprobante (B) */}
            <section aria-labelledby="peor" className="rounded-card-sm bg-recibo-bg px-5 py-1 shadow-soft">
              <hr className="recibo-regla-doble mt-3" />
              <div className="flex items-baseline justify-between gap-3 py-2 font-recibo">
                <h2 id="peor" className="max-w-[17ch] text-[13px] font-bold leading-snug tracking-[0.05em]">
                  {t.p3.peorLinea}
                </h2>
                <p className="num whitespace-nowrap text-[30px] font-bold leading-none tracking-[-0.03em]">
                  {formatUSDC(Math.min(preset.limiteDiario, vault.saldo), { decimals: true })}
                  <small className="ml-1 text-[13px] tracking-normal">USDC</small>
                </p>
              </div>
              <hr className="recibo-regla-doble" />
              <p className="flex items-start gap-2 py-3 text-[15px] text-tinta-700">
                <IconLock size={18} className="mt-0.5 shrink-0 text-calma-700" />
                {t.p3.peorCaso(formatUSDC(Math.min(preset.limiteDiario, vault.saldo)))}
              </p>
            </section>
            {limiteUsado && <InfoNote>{t.p3.limiteUsado(formatUSDC(preset.limiteDiario), `${preset.esperaHoras} h`)}</InfoNote>}
          </>
        )}

        {esperando.length > 0 && (
          <ul className="grid gap-2" aria-label="Retiros en espera">
            {esperando.map((r) => {
              const lista = now !== null && now >= new Date(r.saleEl).getTime();
              return (
                <li key={r.id}>
                  <Link
                    href={`/app/retiro?id=${r.id}`}
                    className="tarjeta-toque flex min-h-touch items-center gap-3 rounded-card-sm bg-espera-100 px-4 py-4 text-tinta-900"
                  >
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-espera-300 text-tinta-900">
                      <IconHourglass size={20} />
                    </span>
                    <span className="flex-1">
                      <b className="num block">{t.p3.pendiente(formatUSDC(r.monto))}</b>
                      <span className="text-sm">
                        {lista ? (
                          t.p3.pendienteLista
                        ) : (
                          <>
                            {t.p3.pendienteSale("")}
                            <Countdown pedidoEl={r.pedidoEl} saleEl={r.saleEl} size="sm" />
                          </>
                        )}{" "}
                        · a {r.destino.nombre}
                      </span>
                    </span>
                    <span className="inline-flex items-center font-bold text-espera-700 underline underline-offset-[3px]">
                      {t.p3.ver}
                      <IconChevron size={18} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <ul className="card grid gap-0 py-2">
          <StatusRow
            icon={vault.alertas.telegram ? <IconCheck size={18} strokeWidth={2.4} /> : <IconBell size={18} />}
            tone={vault.alertas.telegram ? "safe" : "wait"}
            title={vault.alertas.telegram ? t.p3.alertasOk : t.p3.alertasPantalla}
            sub={vault.alertas.telegram ? undefined : t.p3.alertasPantallaSub}
          />
          <StatusRow
            icon={<IconUser size={18} />}
            tone={vault.confianza ? "safe" : "neutral"}
            title={vault.confianza ? t.p3.confianza(vault.confianza.nombre) : t.p3.confianzaNo}
            sub={vault.confianza ? t.p3.confianzaSub : t.p3.confianzaNoSub}
          />
          <StatusRow
            icon={<IconShield size={18} />}
            tone="safe"
            title={`${t.p3.rescate(vault.rescate.nombre)} (…${ult4(vault.rescate.direccion)})`}
          />
        </ul>

        <nav aria-label="Acciones" className="grid grid-cols-3 gap-2.5">
          <ActionButton onClick={() => setRecibir(true)} icon={<IconIn />} label={t.p3.recibir} />
          <ActionButton href="/app/sacar" icon={<IconOut />} label={t.p3.sacar} />
          <ActionButton href="/app/soles" icon={<IconSwap />} label={t.p3.soles} badge={t.p3.vistaPrevia} />
        </nav>

        <Link href="/app/salvar" className="btn btn-stop-soft">
          {t.p3.aSalvo}
        </Link>

        {/* Herramienta de Modo práctica: simular al "ladrón" */}
        {vault.saldo > 0 && !intruso && (
          <section aria-labelledby="sim" className="grid gap-3 rounded-card-sm border border-dashed border-practica-700/40 bg-practica-100/60 p-5">
            <p className="chip chip-practica self-start">
              <span className="chip-dot" aria-hidden="true" />
              {t.global.practicaChip}
            </p>
            <h2 id="sim" className="font-semibold">
              {t.p3.simTitulo}
            </h2>
            <button type="button" className="btn btn-secondary" onClick={simular} disabled={simBusy} aria-busy={simBusy}>
              {simBusy && <Spinner />}
              {t.p3.simCta}
            </button>
          </section>
        )}

        <section aria-labelledby="movs" className="grid gap-2">
          <h2 id="movs" className="font-semibold">
            {t.p3.movimientos}
          </h2>
          {vault.recibos.length === 0 ? (
            <p className="text-tinta-700">{t.p3.sinMovimientos}</p>
          ) : (
            <ul className="card divide-y divide-arena-200 p-0">
              {vault.recibos.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link href={`/app/recibo/${r.id}`} className="flex min-h-touch items-center gap-3 px-4 py-3 hover:bg-arena-50">
                    <span className="flex-1">
                      <span className="block font-semibold">{t.p6.tipo[r.tipo]}</span>
                      <span className="text-xs text-tinta-500">{formatFechaHora(new Date(r.creadoEl))}</span>
                    </span>
                    <span className="num font-semibold">{formatUSDC(r.monto)} USDC</span>
                    <IconChevron size={18} className="text-tinta-500" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-4 grid justify-items-center gap-1 text-center">
          <button
            type="button"
            className="btn-link text-sm"
            onClick={async () => {
              await client.reset();
              router.replace("/app");
            }}
          >
            {t.global.reiniciar}
          </button>
          <p className="text-xs text-tinta-500">{t.global.reiniciarNota}</p>
        </div>

        <RecibirSheet open={recibir} onClose={() => setRecibir(false)} saldoApp={wallet?.saldoUsdc ?? 2680} />
      </Screen>
    </>
  );
}

function StatusRow({
  icon,
  title,
  sub,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  sub?: string;
  tone: "safe" | "wait" | "neutral";
}) {
  const toneCls =
    tone === "safe" ? "bg-calma-100 text-calma-700" : tone === "wait" ? "bg-espera-100 text-espera-700" : "bg-arena-100 text-tinta-700";
  return (
    <li className="flex items-center gap-3 border-t border-arena-200 py-2.5 first:border-t-0">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${toneCls}`}>{icon}</span>
      <p className="text-[15px] text-tinta-700">
        <b className="block text-base text-tinta-900">{title}</b>
        {sub}
      </p>
    </li>
  );
}

function ActionButton({
  href,
  onClick,
  icon,
  label,
  badge,
}: {
  href?: string;
  onClick?: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}) {
  const cls =
    "tarjeta-toque flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-card-sm border border-arena-200/70 bg-white px-1 py-3 text-center text-[15px] font-semibold leading-tight shadow-soft";
  const inner = (
    <>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-calma-50 text-calma-700">{icon}</span>
      {label}
      {badge && (
        <span className="rounded-[6px] bg-practica-100 px-1.5 py-px text-[12px] font-bold text-practica-700">{badge}</span>
      )}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

function RecibirSheet({ open, onClose, saldoApp }: { open: boolean; onClose: () => void; saldoApp: number }) {
  const { client } = useVault();
  const router = useRouter();
  const [monto, setMonto] = useState("200");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const n = Number(monto) || 0;

  return (
    <Sheet open={open} onClose={onClose} title={t.recibir.titulo}>
      <p className="text-tinta-700">{t.recibir.cuerpo}</p>
      <label htmlFor="dep" className="label mt-4">
        {t.o8.montoLabel}
      </label>
      <input
        id="dep"
        inputMode="decimal"
        className="field num text-xl font-bold"
        value={monto}
        onChange={(e) => setMonto(e.target.value.replace(/[^0-9.]/g, ""))}
      />
      <p className="help">{t.o8.tienes(formatUSDC(saldoApp))}</p>
      <button
        type="button"
        className="btn btn-primary mt-4"
        disabled={busy || n <= 0}
        aria-busy={busy}
        onClick={async () => {
          setBusy(true);
          const r = await client.deposit(n);
          router.push(`/app/recibo/${r.id}`);
        }}
      >
        {busy ? (
          <>
            <Spinner /> {t.o8.cargando}
          </>
        ) : (
          t.o8.cta
        )}
      </button>
      <p className="mt-1 text-center text-xs text-tinta-500">{t.global.costo}</p>

      <div className="mt-5 rounded-md bg-arena-100 p-3">
        <p className="text-xs font-semibold text-tinta-700">{t.recibir.direccion}</p>
        <p className="num mt-1 break-all font-mono text-sm">{MOCK_ADDRESSES.baul}</p>
        <button
          type="button"
          className="btn btn-secondary btn-auto mt-2 min-h-touch px-4 text-sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(MOCK_ADDRESSES.baul);
              setCopied(true);
            } catch {}
          }}
        >
          <IconCopy size={18} /> {copied ? t.recibir.copiado : t.recibir.copiar}
        </button>
        <p className="mt-2 text-xs text-practica-700">{t.recibir.qrNota}</p>
      </div>
    </Sheet>
  );
}
