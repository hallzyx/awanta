// Withdraw (/app/withdraw). The owner signs. At or under today's remaining instant limit,
// the tokens leave now and only to the owner's own token account. Above it, this screen
// creates a request to the chosen destination; execute waits until executable_at.

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccountFields, addressError } from "@/components/app/account-fields";
import { Check, Clock, Wallet, Rescue, Plus } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { Button, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { useAppDict, useFmt, useLang } from "@/i18n/client";
import { WALLET_DESTINO } from "@/i18n/display";
import { esperaCorta } from "@/lib/countdown";
import { money, parseMonto, shortAddress } from "@/lib/format";
import { esperaPresetSegundos } from "@/lib/presets";
import { useNow, useVault } from "@/lib/store";
import { disponibleHoy, enEspera } from "@/lib/vault";
import type { NamedAccount } from "@/lib/types";

type Dest = "billetera" | "rescate" | "otra";

export default function SacarPage() {
  const t = useAppDict();
  const lang = useLang();
  const fmt = useFmt();
  const { ready } = useNeedVault();
  const { vault, wallet, client } = useVault();
  const router = useRouter();
  const now = useNow(5000);
  const [raw, setRaw] = useState("");
  const [step, setStep] = useState<"monto" | "destino">("monto");
  const [forzarEspera, setForzarEspera] = useState(false);
  const [dest, setDest] = useState<Dest>("billetera");
  const [otra, setOtra] = useState<NamedAccount>({ nombre: "", direccion: "" });
  const [showErrors, setShowErrors] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  if (!ready || !vault || !wallet) {
    return (
      <>
        <TopBar width="task" title={t.sacar.titulo} close="/app/home" />
        <main id="contenido" className="ma-content ma-content--task">
          <div className="ma-task" aria-busy="true">
            <Skeleton h={120} r={24} />
            <Skeleton h={56} r={16} />
          </div>
        </main>
      </>
    );
  }

  const monto = parseMonto(raw);
  const disp = now === null ? 0 : disponibleHoy(vault, now);
  const libre = Math.max(0, vault.saldo - enEspera(vault));
  const valido = Number.isFinite(monto) && monto > 0;
  const noAlcanza = valido && monto > libre + 1e-9;
  const alToque = valido && !noAlcanza && monto <= disp + 1e-9 && !forzarEspera;
  // The wait shown is the preset's. This client creates vaults with a 60 s chain wait and
  // the clock runs fast to match it (src/lib/countdown.ts). If the chain wait already equals
  // the preset, the two clocks are the same.
  const esperaCadena = vault.esperaSegundos;
  const esperaModo = esperaPresetSegundos(vault.presetId, esperaCadena);
  const espera = esperaCorta(esperaModo);
  const salida = now === null ? null : t.sacar.saleEl(fmt.salida(new Date(now + esperaModo * 1000)));

  const destino: NamedAccount =
    dest === "billetera"
      ? { nombre: WALLET_DESTINO, direccion: wallet.direccion }
      : dest === "rescate"
        ? vault.rescate
        : otra;

  const seguir = () => {
    setShowErrors(true);
    if (!valido || noAlcanza) return;
    setShowErrors(false);
    if (alToque) setConfirm(true);
    else setStep("destino");
  };

  const confirmarDestino = () => {
    if (dest === "otra" && (addressError(otra.direccion, { notSameAs: vault.direccion, what: t.sacar.elDestino, pega: t.campos.pega, noSolana: t.campos.noSolana, noMisma: t.campos.noMisma, estaCuenta: t.campos.estaCuenta }) || !otra.nombre.trim())) {
      setShowErrors(true);
      return;
    }
    setConfirm(true);
  };

  const enviar = async () => {
    if (!client) return;
    setBusy(true);
    setError(null);
    try {
      if (alToque) {
        const m = await client.withdrawSmall(monto);
        router.push(`/app/receipt/${encodeURIComponent(m.id)}`);
      } else {
        const r = await client.requestWithdrawal(monto, destino);
        router.push(`/app/withdrawal?id=${encodeURIComponent(r.id)}&nuevo=1`);
      }
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  const chips = [10, disp > 0 ? disp : null, 100, libre].filter((x, i, a): x is number => x !== null && x > 0 && a.indexOf(x) === i);

  return (
    <>
      <TopBar width="task"
        title={step === "monto" ? t.sacar.titulo : t.sacar.aDonde}
        close={step === "monto" ? "/app/home" : undefined}
        onBack={step === "destino" ? () => setStep("monto") : undefined}
      />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        {step === "monto" ? (
          <div className="ma-task">
            <div className="ma-card ma-stack" style={{ paddingBottom: 16 }}>
              <label htmlFor="monto" className="ma-label" style={{ textAlign: "center" }}>
                {t.sacar.cuanto}
              </label>
              <div className="ma-amountin">
                <span aria-hidden="true">$</span>
                <input
                  id="monto"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0"
                  style={{ width: `${Math.max(1, raw.length) + 0.4}ch` }}
                  value={raw}
                  onChange={(e) => setRaw(e.target.value.replace(/[^\d.,]/g, ""))}
                  aria-describedby="monto-info"
                  aria-invalid={showErrors && (!valido || noAlcanza) ? true : undefined}
                  onKeyDown={(e) => e.key === "Enter" && seguir()}
                />
              </div>
              <div className="ma-chips" aria-label={t.sacar.montos}>
                {chips.map((c) => (
                  <button key={c} type="button" className="ma-chip" aria-pressed={valido && Math.abs(monto - c) < 0.005} onClick={() => setRaw(String(c))}>
                    {c === libre ? t.sacar.todo(money(c)) : money(c)}
                  </button>
                ))}
              </div>
              <p className="ma-small ma-muted" style={{ textAlign: "center" }}>
                {t.sacar.disponible(money(libre), money(disp))}
              </p>
            </div>

            <div id="monto-info" aria-live="polite">
              {showErrors && !valido && <Note tone="error">{t.sacar.montoCero}</Note>}
              {noAlcanza && (
                <Note tone="error" title={t.sacar.noAlcanza}>
                  {enEspera(vault) > 0 ? t.sacar.libres(money(libre), money(enEspera(vault))) : t.sacar.libresSolo(money(libre))}
                </Note>
              )}
              {valido && !noAlcanza && alToque && (
                <Note tone="ok" title={t.sacar.saleAlToque}>
                  {t.sacar.aTuBilletera(shortAddress(wallet.direccion))}
                </Note>
              )}
              {valido && !noAlcanza && !alToque && (
                <Note title={t.sacar.esperara(espera)}>
                  {forzarEspera ? t.sacar.vaOtra : t.sacar.pasaTope(money(disp))} {t.sacar.mientras}
                  {salida && (
                    <span className="ma-small ma-muted" style={{ display: "block", marginTop: 6 }}>
                      {salida}
                    </span>
                  )}
                </Note>
              )}
            </div>
            {valido && !noAlcanza && monto <= disp && (
              <button type="button" className="ma-link ma-small" style={{ justifySelf: "start" }} onClick={() => setForzarEspera((v) => !v)}>
                {forzarEspera ? t.sacar.mejorBilletera : t.sacar.aOtra}
              </button>
            )}
            <div className="ma-task__foot">
              <Button size="lg" block onClick={seguir} disabled={!raw}>
                {t.sacar.seguir}
              </Button>
            </div>
          </div>
        ) : (
          <div className="ma-task">
            <p className="ma-lead">
              {t.sacar.esperaran(money(monto), espera)}
              <b>{t.sacar.nadieCambia}</b>
              {t.sacar.despues}
            </p>
            <div className="ma-options" role="radiogroup" aria-label={t.sacar.destino}>
              <DestOption on={dest === "billetera"} onClick={() => setDest("billetera")} icon={<Wallet />} title={t.sacar.tuBilletera} sub={`${wallet.nombre} (${shortAddress(wallet.direccion)})`} />
              <DestOption on={dest === "rescate"} onClick={() => setDest("rescate")} icon={<Rescue />} title={vault.rescate.nombre} sub={t.sacar.rescateSub(shortAddress(vault.rescate.direccion))} />
              <DestOption on={dest === "otra"} onClick={() => setDest("otra")} icon={<Plus />} title={t.sacar.otra} sub={t.sacar.otraSub} />
            </div>
            {dest === "otra" && (
              <AccountFields value={otra} onChange={setOtra} showErrors={showErrors} namePlaceholder={t.sacar.ejExchange} addressLabel={t.sacar.dirDestino} notSameAs={vault.direccion} what={t.sacar.elDestino} />
            )}
            <div className="ma-task__foot">
              <Button size="lg" block onClick={confirmarDestino}>
                {t.sacar.revisar}
              </Button>
              <Button variant="ghost" block onClick={() => setStep("monto")}>
                {t.sacar.cambiarMonto}
              </Button>
            </div>
          </div>
        )}
      </main>

      <Sheet open={confirm} onClose={() => !busy && setConfirm(false)} title={alToque ? t.sacar.sacas : t.sacar.pides} dismissable={!busy}>
        <div className="ma-stack">
          <p className="ma-amount ma-amount--lg" style={{ textAlign: "center" }}>
            {money(monto)}
          </p>
          <p className="ma-lead" style={{ textAlign: "center" }}>
            {alToque ? (
              <>
                {t.sacar.vaAhora(shortAddress(wallet.direccion))}
              </>
            ) : (
              <>
                {t.sacar.vaEn(destino.nombre === WALLET_DESTINO ? t.chrome.tuBilletera : destino.nombre, shortAddress(destino.direccion), espera)}
              </>
            )}
          </p>
          {!alToque && (
            <ul className="ma-stack ma-stack--sm ma-small">
              <li className="ma-row">
                <Clock width={18} height={18} style={{ flex: "none" }} /> {salida ?? t.sacar.esperaX(espera)}
              </li>
              <li className="ma-row">
                <Check width={18} height={18} style={{ flex: "none" }} /> {t.sacar.siCambias}
              </li>
            </ul>
          )}
          <ErrorNote error={error} onRetry={enviar} />
          <Button size="lg" block onClick={enviar} busy={busy} busyLabel={client?.mode === "devnet" ? t.sacar.confirmando : t.chrome.enviando}>
            {alToque ? t.sacar.sacarX(money(monto)) : t.sacar.pedir}
          </Button>
          <Button variant="ghost" block onClick={() => setConfirm(false)} disabled={busy}>
            {t.comun.volver}
          </Button>
        </div>
      </Sheet>
    </>
  );
}

function DestOption({ on, onClick, icon, title, sub }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <button type="button" role="radio" aria-checked={on} className="ma-option" onClick={onClick}>
      <span className="ma-option__radio" aria-hidden="true" />
      <span className="ma-option__body">
        <span className="ma-option__title" style={{ display: "block" }}>
          {title}
        </span>
        <span className="ma-option__sub" style={{ display: "block" }}>
          {sub}
        </span>
      </span>
      <span className="ma-item__icon" aria-hidden="true">
        {icon}
      </span>
    </button>
  );
}
