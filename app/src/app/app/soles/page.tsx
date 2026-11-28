"use client";

import Link from "next/link";
import { useState } from "react";
import { IconBack } from "@/components/icons";
import { PracticeChip, Screen } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatUSDC } from "@/lib/format";
import { PRESETS } from "@/lib/mock";
import { useVault } from "@/lib/store";

/** Tipo de cambio ILUSTRATIVO (valor redondo), no es un dato de mercado. */
const TC_EJEMPLO = 3.5;

function PreviewBand({ position }: { position: "top" | "bottom" }) {
  return (
    <div
      role="note"
      className={`${
        position === "top" ? "sticky top-0 z-30" : ""
      } -mx-4 flex min-h-10 items-center justify-center gap-2 bg-tinta-900 px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.04em] text-arena-50`}
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-espera-300" aria-hidden="true" />
      {t.global.previewBanda}
    </div>
  );
}

export default function SolesPage() {
  const { vault } = useVault();
  const [monto, setMonto] = useState("500");
  const [visto, setVisto] = useState(false);
  const n = Number(monto) || 0;
  const preset = PRESETS[vault?.presetId ?? "equilibrado"];
  const destino = vault?.rescate.nombre ?? "Mi Binance";
  const soles = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n * TC_EJEMPLO);

  return (
    <>
      <PreviewBand position="top" />
      <header className="flex min-h-14 items-center justify-between gap-2 py-1">
        <Link
          href="/app/panel"
          className="-ml-2 inline-flex min-h-touch items-center gap-1.5 rounded-md px-2 font-semibold text-tinta-700 hover:text-tinta-900"
        >
          <IconBack size={20} />
          {t.global.miBaul}
        </Link>
        <PracticeChip />
      </header>
      <Screen className="gap-5">
        <h1 className="font-display text-2xl font-semibold">{t.p7.titulo}</h1>
        <p className="text-md text-tinta-700">{t.p7.cuerpo}</p>

        <ol className="grid gap-4">
          {[
            t.p7.paso1(destino, formatUSDC(preset.limiteDiario), `${preset.esperaHoras} h`),
            t.p7.paso2,
            t.p7.paso3,
          ].map((p, i) => (
            <li key={p} className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-calma-100 font-bold text-calma-700">
                {i + 1}
              </span>
              <span className="pt-1">{p}</span>
            </li>
          ))}
        </ol>

        <div className="card grid gap-3">
          <label htmlFor="soles-monto" className="label mb-0">
            {t.p7.monto}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-md border-[1.5px] border-arena-400 bg-white px-3 focus-within:border-2 focus-within:border-calma-700">
              <input
                id="soles-monto"
                inputMode="decimal"
                className="num min-h-btn w-full min-w-0 bg-transparent text-xl font-bold outline-none"
                style={{ boxShadow: "none" }}
                value={monto}
                onChange={(e) => {
                  setMonto(e.target.value.replace(/[^0-9.]/g, ""));
                  setVisto(false);
                }}
              />
              <span className="font-semibold text-tinta-700">USDC</span>
            </div>
            <p className="num text-lg font-semibold" aria-live="polite">
              ≈ S/ {soles} <span className="text-xs font-semibold text-practica-700">{t.global.ejemplo}</span>
            </p>
          </div>
          <p className="text-xs text-tinta-500">{t.p7.tc}</p>
          <button type="button" className="btn btn-secondary" onClick={() => setVisto(true)}>
            {t.p7.cta}
          </button>
          {visto && (
            <p role="status" className="rounded-md bg-practica-100 p-3 text-practica-700">
              {t.p7.resultado(formatUSDC(n), soles)}
            </p>
          )}
        </div>

        <Link href="/app/sacar" className="btn-link self-start">
          {t.p7.irSacar}
        </Link>
      </Screen>
      <PreviewBand position="bottom" />
    </>
  );
}
