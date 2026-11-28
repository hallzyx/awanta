"use client";

// Preguntas (en la app): las mismas de la landing, cada respuesta detrás de un toque.

import { Mas } from "@/components/mas";
import { Screen, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { landing } from "@/copy/landing";

const f = landing.faq;

export default function AyudaPage() {
  return (
    <>
      <TopBar back={{ href: "/app/mas", label: t.nav.mas }} />
      <Screen className="gap-3">
        <h1 className="app-titulo mb-2">{t.ayuda.titulo}</h1>
        {f.items.map((p) => (
          <Pregunta key={p.q} q={p.q} a={p.a} />
        ))}
        <Mas resumen={f.masLabel(f.mas.length)} className="px-1" resumenClassName="text-calma-700">
          <div className="grid gap-3 pt-2">
            {f.mas.map((p) => (
              <Pregunta key={p.q} q={p.q} a={p.a} />
            ))}
          </div>
        </Mas>
      </Screen>
    </>
  );
}

function Pregunta({ q, a }: { q: string; a: string }) {
  return (
    <Mas resumen={q} className="card px-4 py-1" resumenClassName="w-full justify-between py-2 text-left font-bold no-underline">
      <p className="pb-3 text-tinta-700">{a}</p>
    </Mas>
  );
}
