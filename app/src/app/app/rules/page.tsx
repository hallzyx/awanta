// Rules (/app/rules). Tightening applies in the same transaction. Loosening creates a
// config change that waits the same chain wait as a large withdrawal (60 s on vaults this
// client creates) and can be cancelled by the owner or the trusted person.

"use client";

import { useState } from "react";
import { AccountFields, addressError } from "@/components/app/account-fields";
import { Clock, Rescue, Users } from "@/components/app/icons";
import { PresetDial } from "@/components/app/rules";
import { Sheet } from "@/components/app/sheet";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { useToast } from "@/components/app/toast";
import { Button, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { useCountdown } from "@/components/app/wait";
import { useAppDict, useFmt } from "@/i18n/client";
import { presetNombre } from "@/i18n/app";
import type { AppDict } from "@/i18n/app";
import { PRESETS, strictness } from "@/lib/presets";
import { money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import { pendingChanges } from "@/lib/vault";
import type { ConfigChange, NamedAccount, PresetId, RulesChange } from "@/lib/types";

export default function ReglasPage() {
  const dict = useAppDict();
  const r = dict.reglas;
  const fmt = useFmt();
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
        <TopBar title={r.titulo} />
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
  const espera = fmt.espera(vault.esperaSegundos);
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
      r.okPedido(espera),
    );
  };

  return (
    <>
      <TopBar title={r.titulo} />
      <main id="contenido" className="ma-content" tabIndex={-1}>
        <div className="ma-grid ma-grid--2">
          <section className="ma-card ma-card--pad-lg ma-stack" aria-labelledby="perilla-t">
            <div className="ma-stack ma-stack--sm">
              <h2 id="perilla-t" className="ma-h2">
                {r.perilla}
              </h2>
              <p className="ma-muted ma-small">
                {r.hoy} <b>{presetNombre(dict, vault.presetId)}</b> · {r.hoyValor(money(vault.limiteDiario), espera)}
              </p>
            </div>
            <PresetDial value={elegido} onChange={setSel} esperaPracticaS={vault.esperaSegundos} labelledBy="perilla-t" />
            {esDuena && cambia && (
              <div className="ma-stack ma-stack--sm" aria-live="polite">
                <Note tone={endurece ? "ok" : "info"} title={endurece ? r.endurecerT : r.aflojarT(espera)}>
                  {endurece ? r.endurecer : r.aflojar}
                </Note>
                <Button block onClick={() => (setError(null), setSheet("preset"))}>
                  {endurece ? r.cambiarAhora(presetNombre(dict, elegido)) : r.pedirCambioA(presetNombre(dict, elegido))}
                </Button>
                <Button variant="ghost" block onClick={() => setSel(null)}>
                  {r.dejar}
                </Button>
              </div>
            )}
            {!cambia && <p className="ma-small ma-muted">{dict.aflojarEspera}</p>}
          </section>

          <div className="ma-stack ma-stack--lg">
            {pendientes.length > 0 && (
              <section className="ma-card ma-stack" aria-labelledby="pend-t">
                <h2 id="pend-t" className="ma-h2">
                  {r.esperando}
                </h2>
                <ul className="ma-list">
                  {pendientes.map((cambio) => (
                    <PendingRow key={cambio.id} c={cambio} canAct={esDuena || vault.rol === "confianza"} />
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
                    {r.rescate}
                  </h2>
                  <p className="ma-item__sub">
                    {vault.rescate.nombre} ({shortAddress(vault.rescate.direccion)})
                    {vault.rescate.registradaEl ? r.desde(fmt.fechaCorta(new Date(vault.rescate.registradaEl))) : ""}
                  </p>
                </div>
                {esDuena && (
                  <Button variant="outline" size="sm" onClick={() => openAcc("rescate")}>
                    {dict.comun.cambiar}
                  </Button>
                )}
              </div>
              <p className="ma-small ma-muted">{r.rescateNota(espera)}</p>
            </section>

            <section className="ma-card ma-stack ma-stack--sm" aria-labelledby="conf-t">
              <div className="ma-row">
                <span className="ma-item__icon">
                  <Users />
                </span>
                <div className="ma-item__body">
                  <h2 id="conf-t" className="ma-h3">
                    {dict.cuentaCampos.confianza}
                  </h2>
                  <p className="ma-item__sub">
                    {vault.confianza ? `${vault.confianza.nombre} (${shortAddress(vault.confianza.direccion)})` : r.nadie}
                  </p>
                </div>
                {esDuena && (
                  <Button variant="outline" size="sm" onClick={() => openAcc("confianza")}>
                    {vault.confianza ? dict.comun.cambiar : dict.comun.agregar}
                  </Button>
                )}
              </div>
              <p className="ma-small ma-muted">{r.confianzaNota}</p>
              {esDuena && vault.confianza && (
                <button type="button" className="ma-link ma-small" style={{ justifySelf: "start" }} onClick={() => (setError(null), setSheet("quitar"))}>
                  {r.quitar(vault.confianza.nombre)}
                </button>
              )}
            </section>
          </div>
        </div>
      </main>

      <Sheet open={sheet === "preset"} onClose={() => !busy && setSheet(null)} title={endurece ? r.endurecesT : r.aflojasT} dismissable={!busy}>
        <p className="ma-lead">{endurece ? r.endurecesTxt(money(PRESETS[elegido].limiteDiario)) : r.aflojasTxt(money(PRESETS[elegido].limiteDiario), espera)}</p>
        <ErrorNote error={error} />
        <Button size="lg" block busy={busy} busyLabel={dict.comun.confirmando} onClick={() => void enviar({ presetId: elegido }, endurece ? r.okEstricto : r.okPedido(espera))}>
          {endurece ? r.endurecerAhora : r.pedirCambio}
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)} disabled={busy}>
          {dict.comun.volver}
        </Button>
      </Sheet>

      <Sheet open={sheet === "rescate" || sheet === "confianza"} onClose={() => !busy && setSheet(null)} title={sheet === "rescate" ? r.nuevaRescate : dict.cuentaCampos.confianza} dismissable={!busy}>
        <p className="ma-muted">{r.cambioEspera(espera)}</p>
        <AccountFields
          value={acc}
          onChange={setAcc}
          showErrors={showErrors}
          nameLabel={sheet === "rescate" ? dict.cuentaCampos.comoLaLlamas : dict.cuentaCampos.quienEs}
          namePlaceholder={sheet === "rescate" ? dict.cuentaCampos.ejCuenta : dict.cuentaCampos.ejPersona}
          addressLabel={sheet === "rescate" ? dict.cuentaCampos.dirCuenta : dict.cuentaCampos.dirBilletera}
          notSameAs={vault.duena.direccion}
          what={sheet === "rescate" ? dict.cuentaCampos.rescate : dict.cuentaCampos.confianza}
        />
        <ErrorNote error={error} />
        <Button size="lg" block busy={busy} busyLabel={dict.comun.confirmando} onClick={submitAcc}>
          {r.pedirCambio}
        </Button>
      </Sheet>

      <Sheet open={sheet === "quitar"} onClose={() => !busy && setSheet(null)} title={r.quitarT(vault.confianza?.nombre ?? "")} dismissable={!busy}>
        <p className="ma-lead">{r.quitarTxt(espera)}</p>
        <ErrorNote error={error} />
        <Button size="lg" variant="tinta" block busy={busy} busyLabel={dict.comun.confirmando} onClick={() => void enviar({ confianza: null }, r.okQuitar(espera))}>
          {r.pedirQuitar}
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)} disabled={busy}>
          {dict.comun.volver}
        </Button>
      </Sheet>
    </>
  );
}

function describe(c: ConfigChange, r: AppDict["reglas"], espera: (s: number) => string): string {
  const parts: string[] = [];
  if (c.limiteDiario !== undefined) parts.push(r.dAlToque(money(c.limiteDiario)));
  if (c.esperaSegundos !== undefined) parts.push(r.dEspera(espera(c.esperaSegundos)));
  if (c.rescate) parts.push(r.dRescate(c.rescate.nombre));
  if (c.cambiaConfianza) parts.push(c.confianza ? r.dConfianza(c.confianza.nombre) : r.dQuitar);
  return parts.join(" · ");
}

function PendingRow({ c, canAct }: { c: ConfigChange; canAct: boolean }) {
  const dict = useAppDict();
  const r = dict.reglas;
  const fmt = useFmt();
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
      toast({ msg: k === "apply" ? r.aplicado : r.cancelado });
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
          <p className="ma-item__title">{describe(c, r, fmt.espera)}</p>
          <p className="ma-item__sub">{cd.vencido ? r.yaSePuede : r.sePodra(cd.restante?.short ?? "…")}</p>
        </div>
      </div>
      {canAct && (
        <div className="ma-row" style={{ flexWrap: "wrap" }}>
          {cd.vencido && (
            <Button size="sm" busy={busy === "apply"} busyLabel={r.aplicando} onClick={() => void act("apply")}>
              {r.aplicar}
            </Button>
          )}
          <Button size="sm" variant="outline" busy={busy === "cancel"} busyLabel={r.cancelando} onClick={() => void act("cancel")}>
            {r.noFuiYo}
          </Button>
        </div>
      )}
      <ErrorNote error={error} />
    </li>
  );
}
