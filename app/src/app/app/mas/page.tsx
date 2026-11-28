"use client";

// Más: todo lo que no es la tarea de cada día. Una lista corta de destinos y, aparte, el
// Modo práctica explicado con sus herramientas (simular un retiro que no hiciste y reiniciar).

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBaul } from "@/components/app-shell";
import { IconChevron, IconInfo, IconQuestion, IconSwap } from "@/components/icons";
import { Screen, Skeleton, Spinner, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatUSDC } from "@/lib/format";
import { PRESETS } from "@/lib/mock";

export default function MasPage() {
  const { vault, loading, client } = useBaul();
  const router = useRouter();
  const [simBusy, setSimBusy] = useState(false);

  if (loading || !vault) {
    return (
      <>
        <TopBar title={t.mas.titulo} h1 />
        <Screen>
          <div aria-busy="true" className="grid gap-3 pt-2">
            <span className="sr-only">{t.global.cargando}</span>
            <Skeleton className="h-48" />
            <Skeleton className="h-40" />
          </div>
        </Screen>
      </>
    );
  }

  const intruso = vault.retiros.some((r) => r.estado === "esperando" && r.pedidoPor === "desconocido");

  const simular = async () => {
    setSimBusy(true);
    try {
      await client.simulateIntruder();
      // Como llegaría el aviso de verdad: se ve en Inicio, con el freno a un toque.
      router.push("/app/inicio");
    } catch {
      setSimBusy(false);
    }
  };

  return (
    <>
      <TopBar title={t.mas.titulo} h1 />
      <Screen className="gap-6">
        {/* La tapa: tu baúl y sus reglas, arriba (la lúcuma no se pierde en las pantallas de lista) */}
        <Link href="/app/mas/limites" className="tapa grid gap-1 px-6 pb-5 pt-10 text-center">
          <span className="saldo text-[1.75rem] leading-tight">{t.mas.baulTitulo(PRESETS[vault.presetId].nombre)}</span>
          <span className="text-[15px] font-bold">
            {t.mas.baulSub(formatUSDC(PRESETS[vault.presetId].limiteDiario), PRESETS[vault.presetId].esperaHoras)}
          </span>
        </Link>
        <ul className="card grid p-0">
          <Destino href="/app/soles" icon={<IconSwap size={20} />} label={t.mas.soles} badge={t.p3.vistaPrevia} />
          <Destino href="/app/mas/ayuda" icon={<IconQuestion size={20} />} label={t.mas.ayuda} />
          <Destino href="/app/mas/limites" icon={<IconInfo size={20} />} label={t.mas.limites} />
        </ul>

        {/* Modo práctica explicado + sus herramientas (azul pizarra: solo Modo práctica) */}
        <section aria-labelledby="practica" className="grid gap-3 rounded-card-sm border border-dashed border-practica-700/40 bg-practica-100/60 p-5">
          <h2 id="practica" className="flex items-center gap-2 font-bold text-practica-700">
            <span className="chip-dot" aria-hidden="true" />
            {t.mas.practicaTitulo}
          </h2>
          <p className="text-[15px] text-tinta-900">{t.mas.practicaTexto}</p>

          <h3 className="mt-2 text-sm font-bold text-tinta-700">{t.mas.herramientas}</h3>
          {intruso ? (
            <div className="grid gap-1">
              <p className="text-[15px]">{t.mas.simYa}</p>
              <Link href="/app/inicio" className="btn-link self-start">
                {t.mas.simIr}
              </Link>
            </div>
          ) : (
            <div className="grid gap-2">
              <p className="text-[15px]">
                <b>{t.p3.simTitulo}.</b> {t.p3.simCuerpo}
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={simular}
                disabled={simBusy || vault.saldo <= 0}
                aria-busy={simBusy}
              >
                {simBusy && <Spinner />}
                {t.p3.simCta}
              </button>
            </div>
          )}
          <div className="mt-1 grid gap-0.5 border-t border-practica-700/20 pt-3">
            <button
              type="button"
              className="btn-link self-start text-practica-700"
              onClick={async () => {
                await client.reset();
                router.replace("/app");
              }}
            >
              {t.global.reiniciar}
            </button>
            <p className="text-xs text-tinta-700">{t.global.reiniciarNota}</p>
          </div>
        </section>
      </Screen>
    </>
  );
}

function Destino({ href, icon, label, badge }: { href: string; icon: React.ReactNode; label: string; badge?: string }) {
  return (
    <li className="border-t border-arena-200 first:border-t-0">
      <Link href={href} className="flex min-h-[60px] items-center gap-3 px-4 py-2.5 hover:bg-arena-50">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-calma-50 text-calma-700">
          {icon}
        </span>
        <span className="min-w-0 flex-1 font-semibold leading-snug">
          {label}
          {badge && (
            <span className="ml-2 inline-block rounded-[6px] bg-practica-100 px-1.5 py-px align-middle text-[12px] font-bold text-practica-700">
              {badge}
            </span>
          )}
        </span>
        <IconChevron size={18} className="shrink-0 text-tinta-600" />
      </Link>
    </li>
  );
}
