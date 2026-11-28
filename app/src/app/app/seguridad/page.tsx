"use client";

// Seguridad: UNA tarea, saber quién y qué te cuida. «Poner todo a salvo» va primero y siempre
// a un toque (Inicio → Seguridad → Poner todo a salvo = 2 toques). Debajo, 4 filas que solo
// informan: cuenta de rescate, persona de confianza, alertas y reglas.

import Link from "next/link";
import { useBaul } from "@/components/app-shell";
import { IconBell, IconCheck, IconHourglass, IconShield, IconUser } from "@/components/icons";
import { Screen, Skeleton, TopBar } from "@/components/ui";
import { Wincha } from "@/components/wincha";
import { t } from "@/copy/es-PE";
import { formatFechaCorta, formatUSDC, ult4 } from "@/lib/format";
import { PRESETS } from "@/lib/mock";

export default function SeguridadPage() {
  const { vault, loading } = useBaul();

  if (loading || !vault) {
    return (
      <>
        <TopBar title={t.seg.titulo} h1 />
        <Screen>
          <div aria-busy="true" className="grid gap-3 pt-2">
            <span className="sr-only">{t.global.cargando}</span>
            <Skeleton className="h-24" />
            <Skeleton className="h-64" />
          </div>
        </Screen>
      </>
    );
  }

  const preset = PRESETS[vault.presetId];
  const u4 = ult4(vault.rescate.direccion);

  return (
    <>
      <TopBar title={t.seg.titulo} h1 />
      <Screen className="gap-6">
        <div className="grid gap-2">
          <Link href="/app/salvar" className="btn btn-stop-soft min-h-[60px] text-lg font-bold">
            <IconShield size={22} />
            {t.p3.aSalvo}
          </Link>
          <p className="px-1 text-sm text-tinta-700">{t.seg.salvarSub(vault.rescate.nombre, u4)}</p>
        </div>

        <section aria-labelledby="s-baul" className="grid gap-2">
          <h2 id="s-baul" className="text-sm font-bold text-tinta-700">
            {t.seg.tuBaul}
          </h2>
          <ul className="card grid p-0">
            <Fila
              icon={<IconShield size={20} />}
              tono="calma"
              label={t.seg.rescate}
              valor={`${vault.rescate.nombre} (…${u4})`}
              sub={t.seg.rescateSub(formatFechaCorta(new Date(vault.rescate.registradaEl)))}
            />
            <Fila
              icon={<IconUser size={20} />}
              tono={vault.confianza ? "calma" : "neutro"}
              label={t.seg.confianza}
              valor={vault.confianza ? vault.confianza.nombre : t.seg.confianzaNo}
              sub={t.seg.confianzaSub}
            />
            <Fila
              icon={vault.alertas.telegram ? <IconCheck size={20} strokeWidth={2.4} /> : <IconBell size={20} />}
              tono={vault.alertas.telegram ? "calma" : "espera"}
              label={t.seg.alertas}
              valor={vault.alertas.telegram ? t.seg.alertasOk : t.seg.alertasPantalla}
              sub={vault.alertas.telegram ? undefined : t.seg.alertasPantallaSub}
            />
            <Fila
              icon={<IconHourglass size={20} />}
              tono="espera"
              label={t.seg.reglas}
              valor={t.seg.reglasValor(preset.nombre, formatUSDC(preset.limiteDiario))}
              sub={t.seg.reglasSub(preset.esperaHoras)}
            >
              <Wincha horas={preset.esperaHoras} className="mt-1.5" />
            </Fila>
          </ul>
          <p className="px-1 text-sm text-tinta-700">{t.o3.asimetria}</p>
        </section>
      </Screen>
    </>
  );
}

function Fila({
  icon,
  tono,
  label,
  valor,
  sub,
  children,
}: {
  icon: React.ReactNode;
  tono: "calma" | "espera" | "neutro";
  label: string;
  valor: string;
  sub?: string;
  children?: React.ReactNode;
}) {
  const cls = tono === "calma" ? "bg-calma-100 text-calma-700" : tono === "espera" ? "bg-espera-100 text-espera-700" : "bg-arena-100 text-tinta-700";
  return (
    <li className="flex items-start gap-3 border-t border-arena-200 px-4 py-3.5 first:border-t-0">
      <span aria-hidden="true" className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full ${cls}`}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-tinta-600">{label}</p>
        <p className="num font-bold leading-snug text-tinta-900">{valor}</p>
        {sub && <p className="text-sm text-tinta-700">{sub}</p>}
        {children}
      </div>
    </li>
  );
}
