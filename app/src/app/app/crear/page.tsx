"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/landing/wordmark";
import { AccountFields, addressError } from "@/components/app/account-fields";
import { ConnectOptions } from "@/components/app/connect";
import { Back, Close, External, PalmIcon, PalmLoader, Rescue, Telegram, Users } from "@/components/app/icons";
import { PresetDial } from "@/components/app/rules";
import { Button, ErrorNote, Note, PracticePill, Steps, Success } from "@/components/app/ui";
import { VaultError } from "@/lib/vault";
import { PRESETS } from "@/lib/presets";
import { BOT_USERNAME, explorerTx, telegramLink } from "@/lib/solana/config";
import { useAppDict, useFmt } from "@/i18n/client";
import { presetNombre } from "@/i18n/app";
import { money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import { clearDraft, EMPTY_DRAFT, readDraft, saveDraft, type Draft } from "./draft";

const MOCK_RESCUE = "9xQeWvG8Rk2mCbYt4HsDnL6pVaZu3JfEoXw1PiT57Kq2";

export default function CrearPage() {
  const dict = useAppDict();
  const c = dict.crear;
  const fmt = useFmt();
  const { client, loading, wallet, vault, refresh } = useVault();
  const router = useRouter();
  const [d, setD] = useState<Draft>(EMPTY_DRAFT);
  const [loaded, setLoaded] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [phase, setPhase] = useState<"form" | "fondos" | "creando" | "listo">("form");
  const [error, setError] = useState<unknown>(null);
  const [firma, setFirma] = useState<string | undefined>();
  const headRef = useRef<HTMLHeadingElement>(null);

  // Recupera el borrador (volver sin perder datos / seguir después).
  useEffect(() => {
    const saved = readDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setD(saved);
    setLoaded(true);
  }, []);

  // Ya tiene baúl: no hay nada que crear.
  useEffect(() => {
    if (!loading && vault && phase === "form") router.replace("/app/inicio");
  }, [loading, vault, phase, router]);

  const update = (patch: Partial<Draft>) => {
    const next = { ...d, ...patch };
    setD(next);
    if (loaded) saveDraft(next);
  };

  const go = (step: number) => {
    setShowErrors(false);
    setError(null);
    update({ step });
    requestAnimationFrame(() => headRef.current?.focus({ preventScroll: false }));
  };

  const step = Math.min(Math.max(d.step, 1), c.pasos.length);
  const owner = wallet?.direccion;

  const stepError = (): string | null => {
    if (step === 1 && !d.nombre.trim()) return "nombre";
    if (step === 3 && (addressError(d.rescate.direccion, { notSameAs: owner, what: "La cuenta de rescate" }) || !d.rescate.nombre.trim()))
      return "rescate";
    if (step === 4 && d.conConfianza === null) return "elegir";
    if (
      step === 4 &&
      d.conConfianza &&
      (addressError(d.confianza.direccion, { notSameAs: owner, what: "Tu persona de confianza" }) || !d.confianza.nombre.trim())
    )
      return "confianza";
    if (step === 4 && d.conConfianza && d.confianza.direccion === d.rescate.direccion) return "igual";
    return null;
  };

  const next = () => {
    const err = stepError();
    if (err) {
      setShowErrors(true);
      return;
    }
    go(step + 1);
  };

  const crear = async () => {
    if (!client || !wallet) return;
    setError(null);
    try {
      if (client.mode === "devnet" && (wallet.saldoSol ?? 0) < 0.02) {
        setPhase("fondos");
        await client.fund();
      }
      setPhase("creando");
      const res = await client.createVault({
        nombreDuena: d.nombre.trim(),
        presetId: d.presetId,
        rescate: d.rescate,
        confianza: d.conConfianza ? d.confianza : undefined,
        alertas: { telegram: d.telegram, enPantalla: true },
      });
      setFirma(res.firma);
      clearDraft();
      setPhase("listo");
      await refresh();
    } catch (e) {
      setError(e);
      setPhase("form");
    }
  };

  const usarRescatePractica = async () => {
    let direccion = MOCK_RESCUE;
    if (client?.mode === "devnet") {
      const w = await import("@/lib/solana/wallets");
      direccion = w.practiceRescueAddress();
    }
    update({ rescate: { nombre: d.rescate.nombre.trim() || c.rescatePractica, direccion } });
  };

  // ------------------------------------------------------------------ pantallas especiales

  if (phase === "listo") {
    const tg = vault ? telegramLink(vault.direccion) : null;
    return (
      <Frame>
        <div className="ma-task">
          <Success title={c.listoT}>
            {c.listo(presetNombre(dict, d.presetId), money(PRESETS[d.presetId].limiteDiario))}
          </Success>
          {firma && (
            <a className="ma-link ma-small" style={{ justifySelf: "center" }} href={explorerTx(firma)} target="_blank" rel="noreferrer">
              {c.prueba} <External width={14} height={14} />
            </a>
          )}
          {d.telegram && tg && (
            <a className="ma-btn ma-btn--outline ma-btn--block" href={tg} target="_blank" rel="noreferrer">
              <Telegram /> {c.activarTelegram}
            </a>
          )}
          <div className="ma-task__foot">
            <Link href="/app/guardar" className="ma-btn ma-btn--primary ma-btn--lg ma-btn--block">
              {dict.inicio.primera}
            </Link>
            <Link href="/app/inicio" className="ma-btn ma-btn--ghost ma-btn--block">
              {dict.comun.irBaul}
            </Link>
          </div>
        </div>
      </Frame>
    );
  }

  if (phase === "fondos" || phase === "creando") {
    return (
      <Frame>
        <div className="ma-empty" style={{ minHeight: "60vh", alignContent: "center" }} aria-live="polite">
          <PalmLoader size={64} label={phase === "fondos" ? c.fondosLabel : c.creandoLabel} />
          <h1 className="ma-h2">{phase === "fondos" ? c.fondosT : c.creandoT}</h1>
          <p>{phase === "fondos" ? c.fondos : client?.mode === "devnet" ? c.creandoDevnet : c.creandoMock}</p>
        </div>
      </Frame>
    );
  }

  // ------------------------------------------------------------------ sin billetera: paso 0

  if (!loading && !wallet) {
    return (
      <Frame onClose={() => router.push("/app")}>
        <div className="ma-task">
          <h1 className="ma-title" tabIndex={-1}>
            {c.entraT}
          </h1>
          <p className="ma-lead">{c.entra}</p>
          <ConnectOptions onConnected={() => go(d.step || 1)} />
        </div>
      </Frame>
    );
  }

  const isMock = client?.mode === "mock";
  const p = PRESETS[d.presetId];

  return (
    <Frame
      onBack={step > 1 ? () => go(step - 1) : undefined}
      onClose={() => {
        saveDraft(d);
        router.push("/");
      }}
      closeLabel={c.guardarSeguir}
    >
      <div className="ma-task">
        <Steps step={step} total={c.pasos.length} label={c.pasos[step - 1]} />

        {step === 1 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              {c.nombreT}
            </h1>
            <p className="ma-lead">{c.nombre}</p>
            <div className="ma-field">
              <label className="ma-label" htmlFor="nombre">
                {c.nombreLabel}
              </label>
              <input
                id="nombre"
                className="ma-input"
                value={d.nombre}
                maxLength={28}
                autoComplete="given-name"
                placeholder={c.nombreEj}
                aria-invalid={showErrors && !d.nombre.trim() ? true : undefined}
                onChange={(e) => update({ nombre: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && next()}
              />
              {showErrors && !d.nombre.trim() && <p className="ma-err">{c.nombreErr}</p>}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title" id="reglas-t">
              {c.reglasT}
            </h1>
            <p className="ma-lead">{c.reglas}</p>
            <PresetDial value={d.presetId} onChange={(presetId) => update({ presetId })} labelledBy="reglas-t" />
            <Note tone="ojo" title={c.ojoT}>
              {c.ojo(money(p.limiteDiario))}
            </Note>
          </section>
        )}

        {step === 3 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              {c.rescateT}
            </h1>
            <p className="ma-lead">
              {c.rescateA}<b>{c.rescateB}</b>{c.rescateC}<b>{c.rescateNo}</b>{c.rescateD}
            </p>
            <AccountFields
              value={d.rescate}
              onChange={(rescate) => update({ rescate })}
              showErrors={showErrors}
              addressLabel={c.rescateDir}
              addressHelp={c.rescateAyuda}
              notSameAs={owner}
              what={c.rescateB}
            />
            <div className="ma-card ma-card--flat ma-row" style={{ alignItems: "flex-start" }}>
              <Rescue width={22} height={22} style={{ flex: "none", color: "var(--m-azul)", marginTop: 2 }} />
              <div className="ma-stack ma-stack--sm">
                <p className="ma-small">
                  <b>{c.probandoT}</b> {c.probando}
                  {!isMock && c.probandoReal}
                </p>
                <button type="button" className="ma-link ma-small" style={{ justifySelf: "start" }} onClick={usarRescatePractica}>
                  {c.usarPractica}
                </button>
              </div>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              {c.confianzaT}
            </h1>
            <p className="ma-lead">
              {c.confianzaA}<b>{c.confianzaB}</b>{c.confianzaC}<b>{c.confianzaNunca}</b>{c.confianzaD}
            </p>
            <div className="ma-options" role="radiogroup" aria-label={c.confianzaGrupo}>
              <button type="button" role="radio" aria-checked={d.conConfianza === true} className="ma-option" onClick={() => update({ conConfianza: true })}>
                <span className="ma-option__radio" aria-hidden="true" />
                <span className="ma-option__body">
                  <span className="ma-option__title" style={{ display: "block" }}>
                    {c.siAgregar}
                  </span>
                  <span className="ma-option__sub" style={{ display: "block" }}>
                    {c.siAgregarSub}
                  </span>
                </span>
                <Users width={22} height={22} style={{ color: "var(--m-azul)" }} />
              </button>
              <button type="button" role="radio" aria-checked={d.conConfianza === false} className="ma-option" onClick={() => update({ conConfianza: false })}>
                <span className="ma-option__radio" aria-hidden="true" />
                <span className="ma-option__body">
                  <span className="ma-option__title" style={{ display: "block" }}>
                    {c.ahoraNo}
                  </span>
                  <span className="ma-option__sub" style={{ display: "block" }}>
                    {c.ahoraNoSub}
                  </span>
                </span>
              </button>
            </div>
            {showErrors && d.conConfianza === null && <p className="ma-err">{c.elegirErr}</p>}
            {d.conConfianza && (
              <AccountFields
                value={d.confianza}
                onChange={(confianza) => update({ confianza })}
                showErrors={showErrors}
                nameLabel={dict.cuentaCampos.quienEs}
                namePlaceholder={dict.cuentaCampos.ejPersona}
                addressLabel={dict.cuentaCampos.dirBilletera}
                notSameAs={owner}
                what={dict.cuentaCampos.confianza}
              />
            )}
            {showErrors && d.conConfianza && d.confianza.direccion && d.confianza.direccion === d.rescate.direccion && (
              <p className="ma-err">{c.igualErr}</p>
            )}
          </section>
        )}

        {step === 5 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              {c.avisosT}
            </h1>
            <p className="ma-lead">{c.avisos}</p>
            <div className="ma-options">
              <div className="ma-option" aria-disabled="true" style={{ cursor: "default" }}>
                <span className="ma-avatar ma-avatar--soft" aria-hidden="true">
                  <PalmIcon />
                </span>
                <span className="ma-option__body">
                  <span className="ma-option__title" style={{ display: "block" }}>
                    {c.enApp}
                  </span>
                  <span className="ma-option__sub" style={{ display: "block" }}>
                    {c.enAppSub}
                  </span>
                </span>
                <span className="ma-pill ma-pill--ok">{c.activo}</span>
              </div>
              {BOT_USERNAME ? (
                <button type="button" role="switch" aria-checked={d.telegram} className="ma-option" onClick={() => update({ telegram: !d.telegram })}>
                  <span className="ma-avatar ma-avatar--soft" aria-hidden="true">
                    <Telegram />
                  </span>
                  <span className="ma-option__body">
                    <span className="ma-option__title" style={{ display: "block" }}>
                      Telegram
                    </span>
                    <span className="ma-option__sub" style={{ display: "block" }}>
                      {c.telegramSub}
                    </span>
                  </span>
                  <span className={`ma-pill ${d.telegram ? "ma-pill--ok" : "ma-pill--soft"}`}>{d.telegram ? c.si : c.no}</span>
                </button>
              ) : (
                <Note>{c.sinTelegram}</Note>
              )}
            </div>
          </section>
        )}

        {step === 6 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              {c.revisarT}
            </h1>
            <ul className="ma-card ma-list">
              <ReviewRow label={c.rNombre} value={d.nombre} onEdit={() => go(1)} />
              <ReviewRow label={c.rReglas} value={c.rReglasValor(presetNombre(dict, d.presetId), money(p.limiteDiario), fmt.espera(60))} onEdit={() => go(2)} />
              <ReviewRow label={c.rRescate} value={`${d.rescate.nombre} (${shortAddress(d.rescate.direccion)})`} onEdit={() => go(3)} />
              <ReviewRow
                label={c.rConfianza}
                value={d.conConfianza ? `${d.confianza.nombre} (${shortAddress(d.confianza.direccion)})` : c.rNinguna}
                onEdit={() => go(4)}
              />
              <ReviewRow label={c.rAvisos} value={d.telegram && BOT_USERNAME ? c.rAppTelegram : c.rApp} onEdit={() => go(5)} />
            </ul>
            <Note>
              {isMock ? c.notaMock : c.notaDevnet} {c.notaAflojar}
            </Note>
            <ErrorNote
              error={error}
              onRetry={crear}
              extra={
                error instanceof VaultError && (error.code === "airdrop_limit" || error.code === "insufficient_sol") && wallet ? (
                  <a className="ma-link" href="https://faucet.solana.com" target="_blank" rel="noreferrer">
                    {c.abrirFaucet}
                  </a>
                ) : null
              }
            />
            {error instanceof VaultError && (error.code === "airdrop_limit" || error.code === "insufficient_sol") && wallet && (
              <p className="ma-small ma-muted">
                {c.tuDireccion} <span className="ma-mono">{wallet.direccion}</span>
              </p>
            )}
          </section>
        )}

        <div className="ma-task__foot">
          {step < c.pasos.length ? (
            <Button size="lg" block onClick={next}>
              {c.seguir}
            </Button>
          ) : (
            <Button size="lg" block onClick={crear}>
              {c.crear}
            </Button>
          )}
          {step === 4 && d.conConfianza === null && (
            <Button variant="ghost" block onClick={() => (update({ conConfianza: false }), go(5))}>
              {c.saltar}
            </Button>
          )}
        </div>
      </div>
    </Frame>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  const dict = useAppDict();
  const c = dict.crear;
  return (
    <li className="ma-item" style={{ cursor: "default" }}>
      <span className="ma-item__body">
        <span className="ma-item__sub" style={{ display: "block", marginTop: 0 }}>
          {label}
        </span>
        <span className="ma-item__title" style={{ display: "block" }}>
          {value}
        </span>
      </span>
      <button type="button" className="ma-btn ma-btn--ghost ma-btn--sm" onClick={onEdit} aria-label={c.cambiarX(label)}>
        {dict.comun.cambiar}
      </button>
    </li>
  );
}

/** Marco de la creación: barra simple con volver, marca y «guardar y seguir después». */
function Frame({
  children,
  onBack,
  onClose,
  closeLabel,
}: {
  children: React.ReactNode;
  onBack?: () => void;
  onClose?: () => void;
  closeLabel?: string;
}) {
  const dict = useAppDict();
  const salir = closeLabel ?? dict.crear.salir;
  return (
    <>
      <header className="ma-bare-top">
        {onBack ? (
          <button type="button" className="ma-iconbtn" onClick={onBack} aria-label={dict.crear.volverPaso}>
            <Back />
          </button>
        ) : (
          <Link href="/" aria-label={dict.comun.marcaInicio} style={{ color: "var(--m-azul)", display: "inline-flex" }}>
            <Wordmark className="wm" title="" />
          </Link>
        )}
        <div className="ma-row">
          <span className="ma-only-desk">
            <PracticePill />
          </span>
          {onClose && (
            <button type="button" className="ma-btn ma-btn--ghost ma-btn--sm" onClick={onClose} aria-label={salir}>
              <Close />
              <span className="ma-only-desk">{salir}</span>
            </button>
          )}
        </div>
      </header>
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
