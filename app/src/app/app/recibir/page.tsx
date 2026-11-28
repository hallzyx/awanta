"use client";

// Recibir (antes una hoja dentro del Panel): pantalla completa de UNA tarea, guardar plata
// de tu app de pagos en tu baúl. La dirección del baúl (para recibir desde otra cuenta) va plegada.

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBaul } from "@/components/app-shell";
import { IconCopy } from "@/components/icons";
import { Mas } from "@/components/mas";
import { Screen, Skeleton, Spinner, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatUSDC } from "@/lib/format";
import { MOCK_ADDRESSES } from "@/lib/mock";

export default function RecibirPage() {
  const { client, vault, wallet, loading } = useBaul();
  const router = useRouter();
  const [monto, setMonto] = useState("200");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const n = Number(monto) || 0;
  const saldoApp = wallet?.saldoUsdc ?? 2680;
  const back = { href: "/app/inicio", label: t.nav.inicio };

  if (loading || !vault) {
    return (
      <>
        <TopBar back={back} title={t.recibir.corto} />
        <Screen>
          <Skeleton className="h-10 w-60" />
          <Skeleton className="h-20" />
        </Screen>
      </>
    );
  }

  return (
    <>
      <TopBar back={back} title={t.recibir.corto} />
      <Screen className="gap-5">
        <div className="grid gap-2">
          <h1 className="titular titular-app">{t.recibir.titulo}</h1>
          <p className="text-tinta-700">{t.recibir.cuerpo}</p>
        </div>
        <div>
          <label htmlFor="dep" className="sr-only">
            {t.o8.montoLabel}
          </label>
          <div className="flex items-center gap-3 rounded-card-sm border-[1.5px] border-arena-400 bg-white px-5 shadow-soft focus-within:border-2 focus-within:border-calma-700">
            <input
              id="dep"
              inputMode="decimal"
              className="num min-h-[72px] w-full bg-transparent text-3xl font-bold outline-none"
              style={{ boxShadow: "none" }}
              value={monto}
              onChange={(e) => setMonto(e.target.value.replace(/[^0-9.]/g, ""))}
              aria-describedby="dep-ayuda"
            />
            <span className="text-lg font-semibold text-tinta-700">USDC</span>
          </div>
          <p id="dep-ayuda" className="mt-2 text-tinta-700">
            {t.o8.tienes(formatUSDC(saldoApp))}
          </p>
        </div>

        <Mas resumen={t.recibir.otraCuenta} className="px-1" resumenClassName="text-tinta-900">
          <div className="mt-1 rounded-md bg-arena-100 p-3">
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
        </Mas>

        <div className="mt-auto grid gap-2">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || n <= 0 || n > saldoApp}
            aria-busy={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const r = await client.deposit(n);
                router.replace(`/app/recibo/${r.id}`);
              } catch {
                setBusy(false);
              }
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
          <p className="text-center text-xs text-tinta-600">{t.global.costo}</p>
        </div>
      </Screen>
    </>
  );
}
