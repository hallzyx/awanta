"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBaul } from "@/components/app-shell";
import { AccountField, validateAccount, type AccountValue } from "@/components/account-field";
import { IconHourglass, IconInfo } from "@/components/icons";
import { InfoNote, Screen, Skeleton, Spinner, TopBar } from "@/components/ui";
import { t } from "@/copy/es-PE";
import { formatHoraSalida, formatUSDC, ult4 } from "@/lib/format";
import { PRESETS } from "@/lib/mock";
import { useNow } from "@/lib/store";
import { disponibleHoy, effectiveWaitSeconds, enEspera } from "@/lib/vault";

export default function SacarPage() {
  const { vault, loading, client } = useBaul();
  const router = useRouter();
  const now = useNow(1000);
  const [monto, setMonto] = useState("20");
  const [destino, setDestino] = useState<"rescate" | "otra">("rescate");
  const [otra, setOtra] = useState<AccountValue>({ nombre: "", direccion: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  if (loading || !vault) {
    return (
      <>
        <TopBar back={{ href: "/app/inicio", label: t.nav.inicio }} />
        <Screen>
          <Skeleton className="h-10 w-60" />
          <Skeleton className="h-20" />
        </Screen>
      </>
    );
  }

  const preset = PRESETS[vault.presetId];
  const hoy = disponibleHoy(vault, now ?? new Date(vault.ventanaInicio).getTime());
  const libre = Math.max(0, vault.saldo - enEspera(vault));
  const n = Number(monto) || 0;
  const instante = n > 0 && n <= hoy;
  const grande = n > hoy;
  const excede = n > libre;
  const sale = new Date((now ?? new Date(vault.ventanaInicio).getTime()) + effectiveWaitSeconds(preset.esperaHoras) * 1000);
  const otraErr = validateAccount(otra, vault.duena.direccion);
  const otraOk = !otraErr.nombre && !otraErr.dir && otra.direccion.length > 0;
  const destinoFinal =
    destino === "rescate" ? { nombre: vault.rescate.nombre, direccion: vault.rescate.direccion } : otra;

  const sacarInstante = async (amount: number) => {
    setBusy(true);
    setError(false);
    try {
      const r = await client.withdrawSmall(amount);
      router.replace(`/app/recibo/${r.id}`);
    } catch {
      setError(true);
      setBusy(false);
    }
  };

  const pedir = async () => {
    if (destino === "otra" && !otraOk) return setShowErrors(true);
    setBusy(true);
    setError(false);
    try {
      const wd = await client.requestWithdrawal(n, { nombre: destinoFinal.nombre.trim(), direccion: destinoFinal.direccion });
      router.replace(`/app/retiro?id=${wd.id}`);
    } catch {
      setError(true);
      setBusy(false);
    }
  };

  return (
    <>
      <TopBar back={{ href: "/app/inicio", label: t.nav.inicio }} />
      <Screen className="gap-5">
        {/* La tapa: el monto se escribe bajo el arco del baúl */}
        <div className="tapa px-5 pb-5 pt-10">
          <h1 className="titular titular-app mb-4 text-center">{t.sacar.titulo}</h1>
          <label htmlFor="monto" className="sr-only">
            {t.sacar.montoLabel}
          </label>
          <div className="flex items-center gap-3 rounded-lg border-2 border-tinta-900 bg-white px-4">
            <input
              id="monto"
              inputMode="decimal"
              className="num min-h-[72px] w-full bg-transparent text-3xl font-bold outline-none"
              style={{ boxShadow: "none" }}
              value={monto}
              onChange={(e) => setMonto(e.target.value.replace(/[^0-9.]/g, ""))}
              aria-describedby="disp"
            />
            <span className="text-lg font-semibold text-tinta-700">USDC</span>
          </div>
          <p id="disp" className="mt-2 text-center font-bold">
            {t.sacar.disponible(formatUSDC(hoy))}
          </p>
        </div>

        <div aria-live="polite" className="grid gap-4">
          {excede && <InfoNote>{t.sacar.sinSaldo(formatUSDC(libre))}</InfoNote>}

          {instante && (
            <p className="rounded-md bg-calma-50 p-3">{t.sacar.instante(ult4(vault.duena.direccion))}</p>
          )}

          {grande && !excede && (
            <>
              <fieldset className="grid gap-2">
                <legend className="label">{t.sacar.destino}</legend>
                {(
                  [
                    ["rescate", `${vault.rescate.nombre} (…${ult4(vault.rescate.direccion)})`],
                    ["otra", t.sacar.otra],
                  ] as const
                ).map(([v, label]) => (
                  <label
                    key={v}
                    className={`flex min-h-touch cursor-pointer items-center gap-3 rounded-md px-4 py-3 ${
                      destino === v ? "border-2 border-calma-700 bg-calma-50" : "border border-arena-200 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="destino"
                      value={v}
                      checked={destino === v}
                      onChange={() => setDestino(v)}
                      className="h-5 w-5 accent-calma-700"
                    />
                    <span className="num font-semibold">{label}</span>
                  </label>
                ))}
              </fieldset>
              {destino === "otra" && (
                <AccountField value={otra} onChange={setOtra} ownAddress={vault.duena.direccion} showErrors={showErrors} />
              )}
              <p className="flex items-start gap-2 rounded-md bg-espera-100 p-3 text-tinta-900">
                <IconHourglass size={22} className="mt-0.5 shrink-0 text-espera-700" />
                <span>
                  {t.sacar.espera(`${preset.esperaHoras} h`, formatHoraSalida(sale))}{" "}
                  <b className="text-practica-700">{t.global.practicaEspera}</b>
                </span>
              </p>
              <p className="flex items-start gap-2 text-tinta-700">
                <IconInfo size={20} className="mt-0.5 shrink-0" />
                {t.sacar.urgente}
              </p>
            </>
          )}
        </div>

        <div className="mt-auto grid gap-2">
          {error && <InfoNote>{t.p5.err}</InfoNote>}
          {grande && !excede ? (
            <button type="button" className="btn btn-primary" onClick={pedir} disabled={busy} aria-busy={busy}>
              {busy ? (
                <>
                  <Spinner /> {t.sacar.pidiendo}
                </>
              ) : (
                t.sacar.ctaPedir
              )}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => sacarInstante(n)}
              disabled={busy || !instante}
              aria-busy={busy}
            >
              {busy ? (
                <>
                  <Spinner /> {t.sacar.enviando}
                </>
              ) : (
                t.sacar.ctaInstante(formatUSDC(n))
              )}
            </button>
          )}
          {grande && !excede && hoy > 0 && (
            <button type="button" className="btn-link justify-center" onClick={() => sacarInstante(hoy)} disabled={busy}>
              {t.sacar.dividirCta(formatUSDC(hoy))}
            </button>
          )}
          <p className="text-center text-xs text-tinta-600">{t.global.costo}</p>
        </div>
      </Screen>
    </>
  );
}
