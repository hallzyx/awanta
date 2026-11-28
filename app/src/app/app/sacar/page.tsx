"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccountFields, addressError } from "@/components/app/account-fields";
import { Check, Clock, Wallet, Rescue, Plus } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { Button, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { app } from "@/copy/app";
import { avisoPractica, esperaCorta } from "@/lib/countdown";
import { formatHora, formatSalida, money, parseMonto, shortAddress } from "@/lib/format";
import { esperaPresetSegundos } from "@/lib/presets";
import { useNow, useVault } from "@/lib/store";
import { disponibleHoy, enEspera } from "@/lib/vault";
import type { NamedAccount } from "@/lib/types";

type Dest = "billetera" | "rescate" | "otra";

export default function SacarPage() {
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
        <TopBar width="task" title="Sacar" close="/app/inicio" />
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
  // La espera que se muestra es la del modo; en Modo práctica la cadena espera menos (60 s) y el
  // reloj va acelerado (ver src/lib/countdown.ts). Con espera real, las dos son iguales.
  const esperaCadena = vault.esperaSegundos;
  const esperaModo = esperaPresetSegundos(vault.presetId, esperaCadena);
  const espera = esperaCorta(esperaModo);
  const aviso = avisoPractica({ factor: esperaModo / esperaCadena, esperaMostradaSeg: esperaModo, esperaCadenaSeg: esperaCadena });
  const salida =
    now === null
      ? null
      : aviso
        ? `${aviso.replace(/\.$/, "")}; en la red sale a las ${formatHora(new Date(now + esperaCadena * 1000))}`
        : `Sale el ${formatSalida(new Date(now + esperaModo * 1000))}`;

  const destino: NamedAccount =
    dest === "billetera"
      ? { nombre: "Tu billetera", direccion: wallet.direccion }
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
    if (dest === "otra" && (addressError(otra.direccion, { notSameAs: vault.direccion, what: "El destino" }) || !otra.nombre.trim())) {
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
        router.push(`/app/recibo/${encodeURIComponent(m.id)}`);
      } else {
        const r = await client.requestWithdrawal(monto, destino);
        router.push(`/app/retiro?id=${encodeURIComponent(r.id)}&nuevo=1`);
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
        title={step === "monto" ? "Sacar" : "¿A dónde va?"}
        close={step === "monto" ? "/app/inicio" : undefined}
        onBack={step === "destino" ? () => setStep("monto") : undefined}
      />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        {step === "monto" ? (
          <div className="ma-task">
            <div className="ma-card ma-stack" style={{ paddingBottom: 16 }}>
              <label htmlFor="monto" className="ma-label" style={{ textAlign: "center" }}>
                ¿Cuánto quieres sacar?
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
              <div className="ma-chips" aria-label="Montos rápidos">
                {chips.map((c) => (
                  <button key={c} type="button" className="ma-chip" aria-pressed={valido && Math.abs(monto - c) < 0.005} onClick={() => setRaw(String(c))}>
                    {c === libre ? `Todo (${money(c)})` : money(c)}
                  </button>
                ))}
              </div>
              <p className="ma-small ma-muted" style={{ textAlign: "center" }}>
                Disponible: {money(libre)} · al toque hoy: {money(disp)}
              </p>
            </div>

            <div id="monto-info" aria-live="polite">
              {showErrors && !valido && <Note tone="error">Escribe un monto mayor a cero.</Note>}
              {noAlcanza && (
                <Note tone="error" title="No te alcanza.">
                  En tu baúl hay {money(libre)} libres{enEspera(vault) > 0 ? ` (${money(enEspera(vault))} ya están esperando)` : ""}.
                </Note>
              )}
              {valido && !noAlcanza && alToque && (
                <Note tone="ok" title="Sale al toque">
                  a tu billetera ({shortAddress(wallet.direccion)}). Está dentro de tu límite de hoy.
                </Note>
              )}
              {valido && !noAlcanza && !alToque && (
                <Note title={`Esperará ${espera}.`}>
                  {forzarEspera
                    ? "Va a otra cuenta, así que espera."
                    : `Pasa lo que sale al toque hoy (${money(disp)}).`}{" "}
                  Mientras espera, tú o tu persona de confianza pueden frenarlo.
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
                {forzarEspera ? "Mejor a mi billetera, al toque" : "¿A otra cuenta? Eso espera"}
              </button>
            )}
            <div className="ma-task__foot">
              <Button size="lg" block onClick={seguir} disabled={!raw}>
                Seguir
              </Button>
            </div>
          </div>
        ) : (
          <div className="ma-task">
            <p className="ma-lead">
              {money(monto)} esperarán {espera}. El destino queda fijo: <b>nadie puede cambiarlo</b> después.
            </p>
            <div className="ma-options" role="radiogroup" aria-label="Destino">
              <DestOption on={dest === "billetera"} onClick={() => setDest("billetera")} icon={<Wallet />} title="Tu billetera" sub={`${wallet.nombre} (${shortAddress(wallet.direccion)})`} />
              <DestOption on={dest === "rescate"} onClick={() => setDest("rescate")} icon={<Rescue />} title={vault.rescate.nombre} sub={`Tu cuenta de rescate (${shortAddress(vault.rescate.direccion)})`} />
              <DestOption on={dest === "otra"} onClick={() => setDest("otra")} icon={<Plus />} title="Otra cuenta" sub="Pega la dirección y ponle nombre" />
            </div>
            {dest === "otra" && (
              <AccountFields value={otra} onChange={setOtra} showErrors={showErrors} namePlaceholder="Ej.: Mi exchange" addressLabel="Dirección de destino" notSameAs={vault.direccion} what="El destino" />
            )}
            <div className="ma-task__foot">
              <Button size="lg" block onClick={confirmarDestino}>
                Revisar
              </Button>
              <Button variant="ghost" block onClick={() => setStep("monto")}>
                Cambiar el monto
              </Button>
            </div>
          </div>
        )}
      </main>

      <Sheet open={confirm} onClose={() => !busy && setConfirm(false)} title={alToque ? "¿Sacas al toque?" : "¿Pides el retiro?"} dismissable={!busy}>
        <div className="ma-stack">
          <p className="ma-amount ma-amount--lg" style={{ textAlign: "center" }}>
            {money(monto)}
          </p>
          <p className="ma-lead" style={{ textAlign: "center" }}>
            {alToque ? (
              <>
                Va a <b>tu billetera</b> ({shortAddress(wallet.direccion)}) ahora mismo. Esto no espera ni se puede frenar.
              </>
            ) : (
              <>
                Va a <b>{destino.nombre}</b> ({shortAddress(destino.direccion)}). Sale en {espera}; hasta entonces puedes frenarlo con la palma.
              </>
            )}
          </p>
          {!alToque && (
            <ul className="ma-stack ma-stack--sm ma-small">
              <li className="ma-row">
                <Clock width={18} height={18} style={{ flex: "none" }} /> {salida ?? `Espera ${espera}.`}
              </li>
              <li className="ma-row">
                <Check width={18} height={18} style={{ flex: "none" }} /> {app.hold.frenar.replace("Mantén", "Si cambias de idea: mantén")}.
              </li>
            </ul>
          )}
          <ErrorNote error={error} onRetry={enviar} />
          <Button size="lg" block onClick={enviar} busy={busy} busyLabel={client?.mode === "devnet" ? "Confirmando en devnet…" : "Enviando…"}>
            {alToque ? `Sacar ${money(monto)}` : "Pedir retiro"}
          </Button>
          <Button variant="ghost" block onClick={() => setConfirm(false)} disabled={busy}>
            Volver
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
