"use client";

import { useState } from "react";
import { AccountFields, addressError } from "@/components/app/account-fields";
import { Clock, Rescue, Users } from "@/components/app/icons";
import { PresetDial } from "@/components/app/rules";
import { Sheet } from "@/components/app/sheet";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { useToast } from "@/components/app/toast";
import { Button, ErrorNote, Note, PracticePill, Skeleton } from "@/components/app/ui";
import { useCountdown } from "@/components/app/wait";
import { app } from "@/copy/app";
import { PRESETS, strictness } from "@/lib/presets";
import { formatEspera, formatFechaCorta, money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import { pendingChanges } from "@/lib/vault";
import type { ConfigChange, NamedAccount, PresetId, RulesChange } from "@/lib/types";

export default function ReglasPage() {
  const { ready } = useNeedVault();
  const { vault, client, refresh } = useVault();
  const toast = useToast();
  const [sel, setSel] = useState<PresetId | null>(null);
  const [sheet, setSheet] = useState<null | "preset" | "rescate" | "confianza" | "quitar">(null);
  const [acc, setAcc] = useState<NamedAccount>({ nombre: "", direccion: "" });
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  if (!ready || !vault) {
    return (
      <>
        <TopBar title="Reglas" />
        <main id="contenido" className="ma-content">
          <div className="ma-grid ma-grid--2" aria-busy="true">
            <Skeleton h={420} r={24} />
            <Skeleton h={260} r={24} />
          </div>
        </main>
      </>
    );
  }

  const actual: PresetId = vault.presetId === "personal" ? "equilibrado" : vault.presetId;
  const elegido = sel ?? actual;
  const cambia = elegido !== vault.presetId;
  const endurece = cambia && (vault.presetId === "personal" ? PRESETS[elegido].limiteDiario < vault.limiteDiario : strictness(elegido) > strictness(actual));
  const pendientes = pendingChanges(vault);
  const espera = formatEspera(vault.esperaSegundos);
  const esDuena = vault.rol === "duena";

  const enviar = async (change: RulesChange, okMsg: string) => {
    if (!client) return;
    setBusy(true);
    setError(null);
    try {
      await client.changeRules(change);
      await refresh();
      setSheet(null);
      setSel(null);
      toast({ msg: okMsg });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const openAcc = (k: "rescate" | "confianza") => {
    setAcc({ nombre: "", direccion: "" });
    setShowErrors(false);
    setError(null);
    setSheet(k);
  };

  const submitAcc = () => {
    const what = sheet === "rescate" ? "La cuenta de rescate" : "Tu persona de confianza";
    if (addressError(acc.direccion, { notSameAs: vault.duena.direccion, what }) || !acc.nombre.trim()) {
      setShowErrors(true);
      return;
    }
    void enviar(
      sheet === "rescate" ? { rescate: acc } : { confianza: acc },
      `Pedido. Se podrá aplicar en ${espera}.`,
    );
  };

  return (
    <>
      <TopBar title="Reglas" end={<span className="ma-only-mobile"><PracticePill /></span>} />
      <main id="contenido" className="ma-content" tabIndex={-1}>
        <div className="ma-grid ma-grid--2">
          <section className="ma-card ma-card--pad-lg ma-stack" aria-labelledby="perilla-t">
            <div className="ma-stack ma-stack--sm">
              <h2 id="perilla-t" className="ma-h2">
                Tu perilla
              </h2>
              <p className="ma-muted ma-small">
                Hoy: <b>{vault.presetId === "personal" ? "Reglas personales" : PRESETS[vault.presetId].nombre}</b> · {money(vault.limiteDiario)} al toque por día · espera {espera}
              </p>
            </div>
            <PresetDial value={elegido} onChange={setSel} esperaPracticaS={vault.esperaSegundos} labelledBy="perilla-t" />
            {esDuena && cambia && (
              <div className="ma-stack ma-stack--sm" aria-live="polite">
                <Note tone={endurece ? "ok" : "info"} title={endurece ? "Endurecer es al toque." : `Aflojar espera ${espera}.`}>
                  {endurece ? "Tu límite baja ahora mismo." : "Así nadie puede subir tu límite a escondidas. Mientras espera, puedes cancelarlo."}
                </Note>
                <Button block onClick={() => (setError(null), setSheet("preset"))}>
                  {endurece ? `Cambiar a ${PRESETS[elegido].nombre} ahora` : `Pedir cambio a ${PRESETS[elegido].nombre}`}
                </Button>
                <Button variant="ghost" block onClick={() => setSel(null)}>
                  Dejar como está
                </Button>
              </div>
            )}
            {!cambia && <p className="ma-small ma-muted">{app.aflojarEspera}</p>}
          </section>

          <div className="ma-stack ma-stack--lg">
            {pendientes.length > 0 && (
              <section className="ma-card ma-stack" aria-labelledby="pend-t">
                <h2 id="pend-t" className="ma-h2">
                  Cambios esperando
                </h2>
                <ul className="ma-list">
                  {pendientes.map((c) => (
                    <PendingRow key={c.id} c={c} canAct={esDuena || vault.rol === "confianza"} />
                  ))}
                </ul>
              </section>
            )}

            <section className="ma-card ma-stack ma-stack--sm" aria-labelledby="rescate-t">
              <div className="ma-row">
                <span className="ma-item__icon">
                  <Rescue />
                </span>
                <div className="ma-item__body">
                  <h2 id="rescate-t" className="ma-h3">
                    Cuenta de rescate
                  </h2>
                  <p className="ma-item__sub">
                    {vault.rescate.nombre} ({shortAddress(vault.rescate.direccion)})
                    {vault.rescate.registradaEl ? ` · desde el ${formatFechaCorta(new Date(vault.rescate.registradaEl))}` : ""}
                  </p>
                </div>
                {esDuena && (
                  <Button variant="outline" size="sm" onClick={() => openAcc("rescate")}>
                    Cambiar
                  </Button>
                )}
              </div>
              <p className="ma-small ma-muted">«Poner a salvo» solo puede mandar tu plata aquí. Cambiarla espera {espera}.</p>
            </section>

            <section className="ma-card ma-stack ma-stack--sm" aria-labelledby="conf-t">
              <div className="ma-row">
                <span className="ma-item__icon">
                  <Users />
                </span>
                <div className="ma-item__body">
                  <h2 id="conf-t" className="ma-h3">
                    Persona de confianza
                  </h2>
                  <p className="ma-item__sub">
                    {vault.confianza ? `${vault.confianza.nombre} (${shortAddress(vault.confianza.direccion)})` : "Nadie todavía"}
                  </p>
                </div>
                {esDuena && (
                  <Button variant="outline" size="sm" onClick={() => openAcc("confianza")}>
                    {vault.confianza ? "Cambiar" : "Agregar"}
                  </Button>
                )}
              </div>
              <p className="ma-small ma-muted">Puede frenar retiros y poner todo a salvo. Nunca puede sacar plata ni cambiar tus reglas.</p>
              {esDuena && vault.confianza && (
                <button type="button" className="ma-link ma-small" style={{ justifySelf: "start" }} onClick={() => (setError(null), setSheet("quitar"))}>
                  Quitar a {vault.confianza.nombre}
                </button>
              )}
            </section>
          </div>
        </div>
      </main>

      <Sheet open={sheet === "preset"} onClose={() => !busy && setSheet(null)} title={endurece ? "¿Endureces tus reglas?" : "¿Pides aflojar tus reglas?"} dismissable={!busy}>
        <p className="ma-lead">
          {endurece
            ? `Lo que sale al toque por día baja a ${money(PRESETS[elegido].limiteDiario)}. Se aplica ahora mismo.`
            : `Lo que sale al toque por día subiría a ${money(PRESETS[elegido].limiteDiario)}. Se podrá aplicar en ${espera}; mientras tanto, tú o tu persona de confianza pueden cancelarlo.`}
        </p>
        <ErrorNote error={error} />
        <Button size="lg" block busy={busy} busyLabel="Confirmando…" onClick={() => void enviar({ presetId: elegido }, endurece ? "Listo: tus reglas son más estrictas." : `Pedido. Se podrá aplicar en ${espera}.`)}>
          {endurece ? "Endurecer ahora" : "Pedir el cambio"}
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)} disabled={busy}>
          Volver
        </Button>
      </Sheet>

      <Sheet open={sheet === "rescate" || sheet === "confianza"} onClose={() => !busy && setSheet(null)} title={sheet === "rescate" ? "Nueva cuenta de rescate" : "Persona de confianza"} dismissable={!busy}>
        <p className="ma-muted">Este cambio espera {espera}. Si no fuiste tú quien lo pidió, lo cancelas mientras espera.</p>
        <AccountFields
          value={acc}
          onChange={setAcc}
          showErrors={showErrors}
          nameLabel={sheet === "rescate" ? "¿Cómo la llamas?" : "¿Quién es?"}
          namePlaceholder={sheet === "rescate" ? "Ej.: Mi Binance" : "Ej.: Rosa"}
          addressLabel={sheet === "rescate" ? "Dirección de la cuenta" : "Dirección de su billetera"}
          notSameAs={vault.duena.direccion}
          what={sheet === "rescate" ? "La cuenta de rescate" : "Tu persona de confianza"}
        />
        <ErrorNote error={error} />
        <Button size="lg" block busy={busy} busyLabel="Confirmando…" onClick={submitAcc}>
          Pedir el cambio
        </Button>
      </Sheet>

      <Sheet open={sheet === "quitar"} onClose={() => !busy && setSheet(null)} title={`¿Quitar a ${vault.confianza?.nombre ?? ""}?`} dismissable={!busy}>
        <p className="ma-lead">Dejará de poder frenar retiros por ti. El cambio espera {espera}.</p>
        <ErrorNote error={error} />
        <Button size="lg" variant="tinta" block busy={busy} busyLabel="Confirmando…" onClick={() => void enviar({ confianza: null }, `Pedido. Se aplicará en ${espera} si no lo cancelas.`)}>
          Pedir quitarla
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)} disabled={busy}>
          Volver
        </Button>
      </Sheet>
    </>
  );
}

function describe(c: ConfigChange): string {
  const parts: string[] = [];
  if (c.limiteDiario !== undefined) parts.push(`Al toque por día: ${money(c.limiteDiario)}`);
  if (c.esperaSegundos !== undefined) parts.push(`Espera: ${formatEspera(c.esperaSegundos)}`);
  if (c.rescate) parts.push(`Rescate: ${c.rescate.nombre}`);
  if (c.cambiaConfianza) parts.push(c.confianza ? `Confianza: ${c.confianza.nombre}` : "Quitar persona de confianza");
  return parts.join(" · ");
}

function PendingRow({ c, canAct }: { c: ConfigChange; canAct: boolean }) {
  const { client, refresh } = useVault();
  const toast = useToast();
  const cd = useCountdown(c.pedidoEl, c.aplicaEl);
  const [busy, setBusy] = useState<null | "apply" | "cancel">(null);
  const [error, setError] = useState<unknown>(null);
  const act = async (k: "apply" | "cancel") => {
    if (!client) return;
    setBusy(k);
    setError(null);
    try {
      if (k === "apply") await client.applyConfigChange(c.id);
      else await client.cancelConfigChange(c.id);
      await refresh();
      toast({ msg: k === "apply" ? "Cambio aplicado." : "Cambio cancelado. Tus reglas siguen igual." });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };
  return (
    <li className="ma-stack ma-stack--sm" style={{ padding: "12px 0" }}>
      <div className="ma-row">
        <span className="ma-item__icon">
          <Clock />
        </span>
        <div className="ma-item__body">
          <p className="ma-item__title">{describe(c)}</p>
          <p className="ma-item__sub">{cd.vencido ? "La espera terminó: ya se puede aplicar" : `Se podrá aplicar en ${cd.restante?.short ?? "…"}`}</p>
        </div>
      </div>
      {canAct && (
        <div className="ma-row" style={{ flexWrap: "wrap" }}>
          {cd.vencido && (
            <Button size="sm" busy={busy === "apply"} busyLabel="Aplicando…" onClick={() => void act("apply")}>
              Aplicar
            </Button>
          )}
          <Button size="sm" variant="outline" busy={busy === "cancel"} busyLabel="Cancelando…" onClick={() => void act("cancel")}>
            No fui yo, cancelar
          </Button>
        </div>
      )}
      <ErrorNote error={error} />
    </li>
  );
}
