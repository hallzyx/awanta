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
import { formatEspera, money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import { clearDraft, EMPTY_DRAFT, readDraft, saveDraft, type Draft } from "./draft";

const STEPS = ["Tu nombre", "Tus reglas", "Cuenta de rescate", "Persona de confianza", "Avisos", "Revisar"];
const MOCK_RESCUE = "9xQeWvG8Rk2mCbYt4HsDnL6pVaZu3JfEoXw1PiT57Kq2";

export default function CrearPage() {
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

  const step = Math.min(Math.max(d.step, 1), STEPS.length);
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
    update({ rescate: { nombre: d.rescate.nombre.trim() || "Rescate de práctica", direccion } });
  };

  // ------------------------------------------------------------------ pantallas especiales

  if (phase === "listo") {
    const tg = vault ? telegramLink(vault.direccion) : null;
    return (
      <Frame>
        <div className="ma-task">
          <Success title="Listo, tu baúl está creado.">
            Regla {PRESETS[d.presetId].nombre}: hasta {money(PRESETS[d.presetId].limiteDiario)} al toque por día; lo demás espera.
          </Success>
          {firma && (
            <a className="ma-link ma-small" style={{ justifySelf: "center" }} href={explorerTx(firma)} target="_blank" rel="noreferrer">
              Ver la prueba pública <External width={14} height={14} />
            </a>
          )}
          {d.telegram && tg && (
            <a className="ma-btn ma-btn--outline ma-btn--block" href={tg} target="_blank" rel="noreferrer">
              <Telegram /> Activar avisos en Telegram
            </a>
          )}
          <div className="ma-task__foot">
            <Link href="/app/guardar" className="ma-btn ma-btn--primary ma-btn--lg ma-btn--block">
              Guardar tu primera plata
            </Link>
            <Link href="/app/inicio" className="ma-btn ma-btn--ghost ma-btn--block">
              Ir a mi baúl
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
          <PalmLoader size={64} label={phase === "fondos" ? "Consiguiendo SOL de prueba" : "Creando tu baúl"} />
          <h1 className="ma-h2">{phase === "fondos" ? "Consiguiendo SOL de prueba…" : "Creando tu baúl…"}</h1>
          <p>
            {phase === "fondos"
              ? "Cada operación cuesta menos de 1 centavo en SOL de devnet. Lo pedimos al grifo público de prueba."
              : client?.mode === "devnet"
                ? "Estamos escribiendo tus reglas en devnet. Tarda unos segundos."
                : "Guardando tus reglas en el simulador."}
          </p>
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
            Primero, entra con una billetera
          </h1>
          <p className="ma-lead">Tu baúl queda a nombre de la billetera con la que entras. Para probar, usa la de práctica.</p>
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
      closeLabel="Guardar y seguir después"
    >
      <div className="ma-task">
        <Steps step={step} total={STEPS.length} label={STEPS[step - 1]} />

        {step === 1 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              ¿Cómo te llamamos?
            </h1>
            <p className="ma-lead">Lo usamos en tus recibos («Lo frenó: Camila»). Solo queda en este navegador.</p>
            <div className="ma-field">
              <label className="ma-label" htmlFor="nombre">
                Tu nombre
              </label>
              <input
                id="nombre"
                className="ma-input"
                value={d.nombre}
                maxLength={28}
                autoComplete="given-name"
                placeholder="Ej.: Camila"
                aria-invalid={showErrors && !d.nombre.trim() ? true : undefined}
                onChange={(e) => update({ nombre: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && next()}
              />
              {showErrors && !d.nombre.trim() && <p className="ma-err">Escribe cómo te llamamos.</p>}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title" id="reglas-t">
              Elige tus reglas
            </h1>
            <p className="ma-lead">Gira la perilla. Lo chico sale al toque; lo grande espera y lo puedes frenar.</p>
            <PresetDial value={d.presetId} onChange={(presetId) => update({ presetId })} labelledBy="reglas-t" />
            <Note tone="ojo" title="Ojo:">
              lo que sale al toque no espera. Si alguien entra a tu cuenta, eso sí se lo puede llevar: hoy, hasta {money(p.limiteDiario)}.
            </Note>
          </section>
        )}

        {step === 3 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              ¿A dónde va tu plata si algo sale mal?
            </h1>
            <p className="ma-lead">
              Tu <b>cuenta de rescate</b>. Con «Poner a salvo», todo va ahí y a ningún otro lado. Elige una cuenta que <b>no</b> esté en este celular.
            </p>
            <AccountFields
              value={d.rescate}
              onChange={(rescate) => update({ rescate })}
              showErrors={showErrors}
              addressLabel="Dirección de tu cuenta de rescate"
              addressHelp="Cópiala de tu exchange u otra billetera (Solana, red de prueba)."
              notSameAs={owner}
              what="La cuenta de rescate"
            />
            <div className="ma-card ma-card--flat ma-row" style={{ alignItems: "flex-start" }}>
              <Rescue width={22} height={22} style={{ flex: "none", color: "var(--m-azul)", marginTop: 2 }} />
              <div className="ma-stack ma-stack--sm">
                <p className="ma-small">
                  <b>¿Solo estás probando?</b> Usa una cuenta de rescate de práctica, creada en este navegador.
                  {!isMock && " Con plata real tendría que estar en otro equipo."}
                </p>
                <button type="button" className="ma-link ma-small" style={{ justifySelf: "start" }} onClick={usarRescatePractica}>
                  Usar una de práctica
                </button>
              </div>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              ¿Alguien de confianza?
            </h1>
            <p className="ma-lead">
              Tu <b>persona de confianza</b> puede frenar un retiro o poner todo a salvo si tú no llegas. <b>Nunca puede sacar plata</b> ni cambiar tus reglas.
            </p>
            <div className="ma-options" role="radiogroup" aria-label="Persona de confianza">
              <button type="button" role="radio" aria-checked={d.conConfianza === true} className="ma-option" onClick={() => update({ conConfianza: true })}>
                <span className="ma-option__radio" aria-hidden="true" />
                <span className="ma-option__body">
                  <span className="ma-option__title" style={{ display: "block" }}>
                    Sí, agregar a alguien
                  </span>
                  <span className="ma-option__sub" style={{ display: "block" }}>
                    Necesitas la dirección de su billetera.
                  </span>
                </span>
                <Users width={22} height={22} style={{ color: "var(--m-azul)" }} />
              </button>
              <button type="button" role="radio" aria-checked={d.conConfianza === false} className="ma-option" onClick={() => update({ conConfianza: false })}>
                <span className="ma-option__radio" aria-hidden="true" />
                <span className="ma-option__body">
                  <span className="ma-option__title" style={{ display: "block" }}>
                    Ahora no
                  </span>
                  <span className="ma-option__sub" style={{ display: "block" }}>
                    Puedes agregarla después en Reglas (con espera de seguridad).
                  </span>
                </span>
              </button>
            </div>
            {showErrors && d.conConfianza === null && <p className="ma-err">Elige una opción para seguir.</p>}
            {d.conConfianza && (
              <AccountFields
                value={d.confianza}
                onChange={(confianza) => update({ confianza })}
                showErrors={showErrors}
                nameLabel="¿Quién es?"
                namePlaceholder="Ej.: Rosa"
                addressLabel="Dirección de su billetera"
                notSameAs={owner}
                what="Tu persona de confianza"
              />
            )}
            {showErrors && d.conConfianza && d.confianza.direccion && d.confianza.direccion === d.rescate.direccion && (
              <p className="ma-err">Usa una dirección distinta a tu cuenta de rescate.</p>
            )}
          </section>
        )}

        {step === 5 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              ¿Cómo te avisamos?
            </h1>
            <p className="ma-lead">La espera solo sirve si te enteras. Cuando alguien pida un retiro grande, te avisamos para que lo frenes a tiempo.</p>
            <div className="ma-options">
              <div className="ma-option" aria-disabled="true" style={{ cursor: "default" }}>
                <span className="ma-avatar ma-avatar--soft" aria-hidden="true">
                  <PalmIcon />
                </span>
                <span className="ma-option__body">
                  <span className="ma-option__title" style={{ display: "block" }}>
                    Avisos en la app
                  </span>
                  <span className="ma-option__sub" style={{ display: "block" }}>
                    Siempre activos: cada retiro esperando aparece arriba en tu baúl.
                  </span>
                </span>
                <span className="ma-pill ma-pill--ok">Activo</span>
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
                      Un mensaje con el botón para frenar. Lo activas al terminar.
                    </span>
                  </span>
                  <span className={`ma-pill ${d.telegram ? "ma-pill--ok" : "ma-pill--soft"}`}>{d.telegram ? "Sí" : "No"}</span>
                </button>
              ) : (
                <Note>Los avisos por Telegram todavía no están activos en esta versión. Mientras tanto, revisa tu baúl en la app.</Note>
              )}
            </div>
          </section>
        )}

        {step === 6 && (
          <section className="ma-stack">
            <h1 ref={headRef} tabIndex={-1} className="ma-title">
              Revisa y crea tu baúl
            </h1>
            <ul className="ma-card ma-list">
              <ReviewRow label="Nombre" value={d.nombre} onEdit={() => go(1)} />
              <ReviewRow
                label="Reglas"
                value={`${p.nombre}: ${money(p.limiteDiario)} al toque por día · espera ${formatEspera(60)} (práctica)`}
                onEdit={() => go(2)}
              />
              <ReviewRow label="Cuenta de rescate" value={`${d.rescate.nombre} (${shortAddress(d.rescate.direccion)})`} onEdit={() => go(3)} />
              <ReviewRow
                label="Persona de confianza"
                value={d.conConfianza ? `${d.confianza.nombre} (${shortAddress(d.confianza.direccion)})` : "Ninguna por ahora"}
                onEdit={() => go(4)}
              />
              <ReviewRow label="Avisos" value={d.telegram && BOT_USERNAME ? "En la app y Telegram" : "En la app"} onEdit={() => go(5)} />
            </ul>
            <Note>
              {isMock
                ? "Simulador: nada sale de este navegador."
                : "Se crea en devnet con plata de prueba. Tu billetera te pedirá confirmar; el costo es menor a 1 centavo en SOL de prueba."}{" "}
              Para aflojar estas reglas después también habrá espera.
            </Note>
            <ErrorNote
              error={error}
              onRetry={crear}
              extra={
                error instanceof VaultError && (error.code === "airdrop_limit" || error.code === "insufficient_sol") && wallet ? (
                  <a className="ma-link" href="https://faucet.solana.com" target="_blank" rel="noreferrer">
                    Abrir faucet.solana.com
                  </a>
                ) : null
              }
            />
            {error instanceof VaultError && (error.code === "airdrop_limit" || error.code === "insufficient_sol") && wallet && (
              <p className="ma-small ma-muted">
                Tu dirección para pedir SOL de prueba: <span className="ma-mono">{wallet.direccion}</span>
              </p>
            )}
          </section>
        )}

        <div className="ma-task__foot">
          {step < STEPS.length ? (
            <Button size="lg" block onClick={next}>
              Seguir
            </Button>
          ) : (
            <Button size="lg" block onClick={crear}>
              Crear mi baúl
            </Button>
          )}
          {step === 4 && d.conConfianza === null && (
            <Button variant="ghost" block onClick={() => (update({ conConfianza: false }), go(5))}>
              Saltar este paso
            </Button>
          )}
        </div>
      </div>
    </Frame>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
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
      <button type="button" className="ma-btn ma-btn--ghost ma-btn--sm" onClick={onEdit} aria-label={`Cambiar ${label.toLowerCase()}`}>
        Cambiar
      </button>
    </li>
  );
}

/** Marco de la creación: barra simple con volver, marca y «guardar y seguir después». */
function Frame({
  children,
  onBack,
  onClose,
  closeLabel = "Salir",
}: {
  children: React.ReactNode;
  onBack?: () => void;
  onClose?: () => void;
  closeLabel?: string;
}) {
  return (
    <>
      <header className="ma-bare-top">
        {onBack ? (
          <button type="button" className="ma-iconbtn" onClick={onBack} aria-label="Volver al paso anterior">
            <Back />
          </button>
        ) : (
          <Link href="/" aria-label="Awanta, ir a la página principal" style={{ color: "var(--m-azul)", display: "inline-flex" }}>
            <Wordmark className="wm" title="" />
          </Link>
        )}
        <div className="ma-row">
          <span className="ma-only-desk">
            <PracticePill />
          </span>
          {onClose && (
            <button type="button" className="ma-btn ma-btn--ghost ma-btn--sm" onClick={onClose} aria-label={closeLabel}>
              <Close />
              <span className="ma-only-desk">{closeLabel}</span>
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
