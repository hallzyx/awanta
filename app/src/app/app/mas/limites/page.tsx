"use client";

// Qué puede y qué NO puede hacer Awanta (PRD §3 y §9), dentro de la app.
// Lo que no hace: 4 visibles («Nunca mueve tu plata» primero) y 3 más detrás de un toque.

import { IconCheck, IconMinus } from "@/components/icons";
import { Mas } from "@/components/mas";
import { Screen, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { landing } from "@/copy/landing";

const nh = landing.noHace;

export default function LimitesPage() {
  const no = [t.limites.nunca, ...nh.items];
  return (
    <>
      <TopBar back={{ href: "/app/mas", label: t.nav.mas }} />
      <Screen className="gap-6">
        <h1 className="app-titulo">{t.limites.titulo}</h1>

        <section aria-labelledby="l-si" className="grid gap-2">
          <h2 id="l-si" className="text-sm font-bold text-calma-700">
            {t.limites.si}
          </h2>
          <ul className="card grid gap-3">
            {t.limites.siItems.map((s) => (
              <li key={s} className="flex items-start gap-3">
                <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-calma-100 text-calma-700">
                  <IconCheck size={16} strokeWidth={2.6} />
                </span>
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="l-no" className="grid gap-2">
          <h2 id="l-no" className="text-sm font-bold text-tinta-700">
            {t.limites.no}
          </h2>
          <ul className="card grid gap-3">
            {no.map((s) => (
              <li key={s.titulo} className="flex items-start gap-3">
                <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-arena-100 text-tinta-700">
                  <IconMinus size={16} strokeWidth={2.6} />
                </span>
                <span>
                  <b>{s.titulo}.</b> {s.texto}
                </span>
              </li>
            ))}
          </ul>
          <Mas resumen={nh.masLabel(nh.mas.length)} className="px-1" resumenClassName="text-calma-700">
            <ul className="grid gap-2 pb-2 pt-1">
              {nh.mas.map((s) => (
                <li key={s} className="flex items-start gap-3 text-tinta-700">
                  <IconMinus size={16} className="mt-1 shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </Mas>
        </section>
      </Screen>
    </>
  );
}
