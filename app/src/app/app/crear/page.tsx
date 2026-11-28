"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountField, validateAccount, type AccountValue } from "@/components/account-field";
import { IconBack, IconCheck, IconInfo, IconLock } from "@/components/icons";
import { PresetPicker } from "@/components/presets";
import { AwantaSymbol } from "@/components/brand";
import { InfoNote, PracticeChip, Screen, scrollPantallaArriba, Sheet, Spinner } from "@/components/ui";
import { Numero } from "@/components/wincha";
import { t } from "@/copy/es-PE";
import { formatUSDC, ult4 } from "@/lib/format";
import { MOCK_ADDRESSES, PRESETS } from "@/lib/mock";
import { useVault } from "@/lib/store";
import type { PresetId, WalletInfo } from "@/lib/types";

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export default function CrearPage() {
  const { client } = useVault();
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Datos del baúl (nada se pierde al retroceder)
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [nombre, setNombre] = useState("");
  const [presetId, setPresetId] = useState<PresetId>("equilibrado");
  const [rescate, setRescate] = useState<AccountValue>({ nombre: "", direccion: "" });
  const [noCelular, setNoCelular] = useState(false);
  const [confianza, setConfianza] = useState<AccountValue>({ nombre: "", direccion: "" });
  const [conConfianza, setConConfianza] = useState<boolean | null>(null);
  const [alertas, setAlertas] = useState<"none" | "esperando" | "ok" | "err" | "pantalla">("none");
  const [intentos, setIntentos] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectState, setConnectState] = useState<"idle" | "loading" | "ok">("idle");
  const [ayuda, setAyuda] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [monto, setMonto] = useState("2000");

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const go = (s: Step) => {
    setError(null);
    setShowErrors(false);
    setStep(s);
    scrollPantallaArriba();
  };

  const back = () => {
    if (step === 0) router.push("/app");
    else if (step <= 5) go((step - 1) as Step);
  };

  const preset = PRESETS[presetId];

  // ---------- Paso 1: conectar ----------
  const connect = async () => {
    setConnectState("loading");
    try {
      const w = await client.connect();
      setWallet(w);
      setConnectState("ok");
    } catch {
      setConnectState("idle");
      setError(t.o2.rechazado);
    }
  };

  // ---------- Paso 3: rescate ----------
  const rescateErr = validateAccount(rescate, wallet?.direccion);
  const rescateOk = !rescateErr.nombre && !rescateErr.dir && rescate.direccion.length > 0 && noCelular;

  // ---------- Paso 4: confianza ----------
  const confErr = validateAccount(confianza, wallet?.direccion);
  const confOk = !confErr.nombre && !confErr.dir && confianza.direccion.length > 0;

  // ---------- Paso 5: alertas ----------
  const probarAlerta = () => {
    setAlertas("esperando");
    const n = intentos + 1;
    setIntentos(n);
    window.setTimeout(() => setAlertas("ok"), 1600);
  };

  // ---------- Paso 6: crear ----------
  const crear = async () => {
    setBusy(true);
    setError(null);
    try {
      await client.createVault({
        nombreDuena: nombre.trim() || "Tú",
        presetId,
        rescate: { nombre: rescate.nombre.trim(), direccion: rescate.direccion },
        confianza: conConfianza && confOk ? { nombre: confianza.nombre.trim(), direccion: confianza.direccion } : undefined,
        alertas: { telegram: alertas === "ok", enPantalla: true },
      });
      go(6);
    } catch {
      setError(t.o7.err);
    } finally {
      setBusy(false);
    }
  };

  // ---------- Paso 8: guardar ----------
  const saldoApp = wallet?.saldoUsdc ?? 0;
  const montoNum = Number(monto.replace(/,/g, "")) || 0;
  const guardar = async () => {
    setBusy(true);
    try {
      const r = await client.deposit(montoNum);
      router.replace(`/app/recibo/${r.id}`);
    } catch {
      setError(t.global.reintentar);
      setBusy(false);
    }
  };

  const titleCls = "titular titular-app outline-none";

  return (
    <>
      <header className="app-header flex min-h-14 items-center justify-between gap-2 py-1">
        {step <= 5 ? (
          <button
            type="button"
            onClick={back}
            className="-ml-2 inline-flex min-h-touch items-center gap-1.5 rounded-md px-2 font-semibold text-tinta-700 hover:text-tinta-900"
          >
            <IconBack size={20} />
            {t.global.atras}
          </button>
        ) : (
          <span />
        )}
        <PracticeChip />
      </header>

      {step <= 5 && (
        <div className="mb-2 flex-none px-4">
          <p className="mb-3 text-xs font-semibold text-tinta-700">{t.onb.progreso(step + 1)}</p>
          {/* Los pasos como números unidos por la wincha: hecho (calma ✓) · ahora (tinta) · falta (contorno) */}
          <ol className="flex items-center" aria-label={t.onb.progreso(step + 1)}>
            {t.onb.pasos.map((label, i) => (
              <li key={label} className="flex flex-1 items-center last:flex-none">
                <Numero
                  n={i < step ? <IconCheck size={14} strokeWidth={3} /> : i + 1}
                  tono={i < step ? "calma" : i === step ? "tinta" : "linea"}
                  size="sm"
                  className={`transition-colors duration-[var(--mov-calma)] ${i === step ? "pop ring-4 ring-espera-300/70" : ""} ${i > step ? "!border-cielo-2 !text-tinta-600" : ""}`}
                />
                <span className="sr-only">
                  {label}
                  {i < step ? " (listo)" : i === step ? " (paso actual)" : ""}
                </span>
                {i < t.onb.pasos.length - 1 && (
                  <span aria-hidden="true" className={`paso-hilo ${i < step ? "text-calma-700" : "text-cielo-2"}`} />
                )}
              </li>
            ))}
          </ol>
        </div>
      )}

      <Screen className="gap-6">
        {/* ===== O2 · Conectar ===== */}
        {step === 0 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o2.titulo}
            </h1>
            <p className="text-md text-tinta-700">{t.o2.cuerpo}</p>
            {connectState === "ok" && wallet ? (
              <>
                <p className="chip chip-safe animate-pop self-start px-3 py-2 text-sm" role="status">
                  <IconCheck size={16} /> {t.o2.ok(ult4(wallet.direccion))}
                </p>
                <div>
                  <label htmlFor="nombre" className="label">
                    {t.o2.nombreLabel}
                  </label>
                  <input
                    id="nombre"
                    className="field"
                    value={nombre}
                    maxLength={24}
                    autoComplete="given-name"
                    placeholder="Camila"
                    onChange={(e) => setNombre(e.target.value)}
                    aria-describedby="nombre-help"
                  />
                  <p id="nombre-help" className="help">
                    {t.o2.nombreAyuda}
                  </p>
                </div>
                <button type="button" className="btn btn-primary mt-auto" onClick={() => go(1)}>
                  {t.onb.seguir}
                </button>
              </>
            ) : (
              <div className="mt-auto grid gap-3">
                <p className="flex items-start gap-2 rounded-card-sm bg-calma-50 p-5 font-semibold">
                  <IconCheck size={20} className="mt-0.5 shrink-0 text-calma-700" />
                  {t.o2.check1}
                </p>
                {error && <InfoNote>{error}</InfoNote>}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={connect}
                  disabled={connectState === "loading"}
                  aria-busy={connectState === "loading"}
                >
                  {connectState === "loading" ? (
                    <>
                      <Spinner /> {t.o2.cargando}
                    </>
                  ) : (
                    t.o2.cta
                  )}
                </button>
                <p className="text-center text-xs text-practica-700">{t.o2.simulado}</p>
                <a
                  href="https://phantom.com/download"
                  className="btn-link justify-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.o2.sinApp}
                </a>
              </div>
            )}
          </>
        )}

        {/* ===== O3 · Reglas ===== */}
        {step === 1 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o3.titulo}
            </h1>
            <PresetPicker value={presetId} onChange={setPresetId} />
            <p className="flex items-start gap-2 rounded-card-sm bg-calma-50 p-4 font-semibold" aria-live="polite">
              <IconLock size={20} className="mt-0.5 shrink-0 text-calma-700" />
              {t.o3.peorCaso(preset.nombre, formatUSDC(preset.limiteDiario))}
            </p>
            <p className="flex items-start gap-2 text-tinta-700">
              <IconInfo size={20} className="mt-0.5 shrink-0" />
              {t.o3.asimetria}
            </p>
            <p className="text-xs font-semibold text-practica-700">{t.global.practicaEspera}</p>
            <button type="button" className="btn btn-primary mt-auto" onClick={() => go(2)}>
              {t.onb.seguir}
            </button>
          </>
        )}

        {/* ===== O4 · Rescate ===== */}
        {step === 2 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o4.titulo}
            </h1>
            <p className="text-md text-tinta-700">{t.o4.cuerpo}</p>
            <AccountField
              value={rescate}
              onChange={setRescate}
              ownAddress={wallet?.direccion}
              exampleAddress={MOCK_ADDRESSES.rescate}
              showErrors={showErrors}
            />
            <label className="flex min-h-touch cursor-pointer items-center gap-3 rounded-card-sm border-[1.5px] border-arena-400 bg-white px-4 py-4">
              <input
                type="checkbox"
                className="h-6 w-6 shrink-0 accent-calma-700"
                checked={noCelular}
                onChange={(e) => setNoCelular(e.target.checked)}
              />
              <span className="font-semibold">{t.o4.checkCelular}</span>
            </label>
            <p className="flex items-start gap-2 text-tinta-700">
              <IconInfo size={20} className="mt-0.5 shrink-0" />
              {t.o4.fijo}
            </p>
            <button type="button" className="btn-link self-start" onClick={() => setAyuda(true)}>
              {t.o4.ayudaLink}
            </button>
            <div className="mt-auto grid gap-2">
              <button
                type="button"
                className="btn btn-primary"
                aria-disabled={!rescateOk}
                aria-describedby={!rescateOk ? "rescate-why" : undefined}
                onClick={() => (rescateOk ? go(3) : setShowErrors(true))}
              >
                {t.onb.seguir}
              </button>
              {!rescateOk && (
                <p id="rescate-why" className="text-center text-xs text-tinta-500">
                  {t.o4.deshabilitado}
                </p>
              )}
            </div>
            <Sheet open={ayuda} onClose={() => setAyuda(false)} title={t.o4.ayudaTitulo}>
              <ol className="grid gap-3">
                {t.o4.ayudaPasos.map((p, i) => (
                  <li key={p} className="flex items-start gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-calma-100 text-xs font-bold text-calma-700">
                      {i + 1}
                    </span>
                    {p}
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-tinta-700">{t.o4.ayudaNota}</p>
              <button type="button" className="btn btn-primary mt-5" onClick={() => setAyuda(false)}>
                {t.global.entendido}
              </button>
            </Sheet>
          </>
        )}

        {/* ===== O5 · Persona de confianza ===== */}
        {step === 3 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o5.titulo} <span className="chip chip-safe align-middle font-ui">{t.o5.opcional}</span>
            </h1>
            <p className="text-md text-tinta-700">{t.o5.cuerpo}</p>
            <AccountField
              value={confianza}
              onChange={setConfianza}
              ownAddress={wallet?.direccion}
              exampleAddress={MOCK_ADDRESSES.confianza}
              nameLabel={t.o5.nombre}
              nameHelp="Ej.: «Rosa», «Mi contador»"
              required={false}
              showErrors={showErrors}
            />
            <div className="mt-auto grid gap-3">
              <button
                type="button"
                className="btn btn-primary"
                aria-disabled={!confOk}
                onClick={() => {
                  if (!confOk) return setShowErrors(true);
                  setConConfianza(true);
                  go(4);
                }}
              >
                {t.o5.cta(confianza.nombre.trim())}
              </button>
              <button
                type="button"
                className="btn-link justify-center"
                onClick={() => {
                  setConConfianza(false);
                  go(4);
                }}
              >
                {t.o5.saltar}
              </button>
            </div>
          </>
        )}

        {/* ===== O6 · Alertas ===== */}
        {step === 4 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o6.titulo}
            </h1>
            <p className="text-md text-tinta-700">{t.o6.cuerpo}</p>
            {/* Un solo botón primario a la vez: primero probar el aviso, luego «Seguir» */}
            {process.env.NEXT_PUBLIC_BOT_USERNAME && alertas !== "ok" && alertas !== "pantalla" && (
              <p className="text-tinta-700">{t.o6.paso2}</p>
            )}
            <div aria-live="polite">
              {alertas === "esperando" && (
                <p className="flex items-center gap-2 rounded-md bg-espera-100 p-3 text-tinta-900">
                  <Spinner /> {t.o6.esperando}
                </p>
              )}
              {alertas === "ok" && (
                <div className="grid gap-3 rounded-card bg-calma-50 p-5">
                  <p className="flex items-center gap-2 font-semibold text-calma-700">
                    <IconCheck size={20} /> {t.o6.ok}
                  </p>
                  <p className="burbuja fila p-4 text-tinta-900">
                    <b>Awanta · </b>
                    {t.o6.prueba}
                  </p>
                </div>
              )}
              {alertas === "pantalla" && <InfoNote>{t.o6.planbNota}</InfoNote>}
            </div>
            <div className="mt-auto grid gap-3">
              {alertas === "ok" || alertas === "pantalla" ? (
                <button type="button" className="btn btn-primary" onClick={() => go(5)}>
                  {t.onb.seguir}
                </button>
              ) : process.env.NEXT_PUBLIC_BOT_USERNAME ? (
                <a
                  className="btn btn-primary"
                  href={`https://t.me/${process.env.NEXT_PUBLIC_BOT_USERNAME}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={probarAlerta}
                  aria-busy={alertas === "esperando"}
                >
                  {t.o6.cta}
                </a>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={probarAlerta}
                  disabled={alertas === "esperando"}
                  aria-busy={alertas === "esperando"}
                >
                  {t.o6.simular}
                </button>
              )}
              {alertas !== "ok" && alertas !== "pantalla" && (
                <button type="button" className="btn-link justify-center" onClick={() => setAlertas("pantalla")}>
                  {t.o6.planb}
                </button>
              )}
            </div>
          </>
        )}

        {/* ===== O7 · Confirmar ===== */}
        {step === 5 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o7.titulo}
            </h1>
            <dl className="card grid divide-y divide-arena-200 p-0">
              {[
                [t.o7.instante, t.o7.instanteValor(formatUSDC(preset.limiteDiario))],
                [t.o7.espera, `${preset.esperaHoras} h · ${t.p3.esperaPractica}`],
                [t.o7.rescate, `${rescate.nombre} (…${ult4(rescate.direccion)})`],
                [
                  t.o7.confianza,
                  conConfianza && confOk ? `${confianza.nombre} (…${ult4(confianza.direccion)})` : t.o7.confianzaNo,
                ],
                [t.o7.alertas, alertas === "ok" ? t.o7.alertasTelegram : t.o7.alertasPantalla],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <dt className="text-tinta-700">{k}</dt>
                  <dd className="num text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="flex items-start gap-2 rounded-card-sm bg-calma-50 p-4">
              <IconLock size={20} className="mt-0.5 shrink-0 text-calma-700" />
              {t.o7.reglas}
            </p>
            <div className="mt-auto grid gap-2">
              {error && <InfoNote>{error}</InfoNote>}
              <button type="button" className="btn btn-primary" onClick={crear} disabled={busy} aria-busy={busy}>
                {busy ? (
                  <>
                    <Spinner /> {t.o7.cargando}
                  </>
                ) : (
                  t.o7.cta
                )}
              </button>
              <p className="text-center text-xs text-tinta-500">{t.global.costo}</p>
            </div>
          </>
        )}

        {/* ===== Listo ===== */}
        {step === 6 && (
          <div className="grid flex-1 content-center justify-items-center gap-4 text-center">
            {/* El baúl con su sello de listo (decorativo) */}
            <span aria-hidden="true" className="pop relative grid h-[120px] w-[120px] place-items-center rounded-full bg-calma-50 ring-8 ring-calma-100/60">
              <AwantaSymbol size={64} ventana="#EEF6F3" />
              <span className="absolute -right-1 bottom-1 grid h-10 w-10 place-items-center rounded-full bg-calma-700 text-white ring-4 ring-papel">
                <IconCheck size={22} strokeWidth={2.8} />
              </span>
            </span>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o7.ok}
            </h1>
            <p className="text-tinta-700">{t.o7.reglas}</p>
            <button type="button" className="btn btn-primary mt-6" onClick={() => go(7)}>
              {t.o7.okCta}
            </button>
            <Link href="/app/inicio" className="btn-link">
              {t.o8.luego}
            </Link>
          </div>
        )}

        {/* ===== O8 · Guardar ===== */}
        {step === 7 && (
          <>
            <h1 ref={headingRef} tabIndex={-1} className={titleCls}>
              {t.o8.titulo}
            </h1>
            <p className="text-md text-tinta-700">{t.o8.tienes(formatUSDC(saldoApp))}</p>
            <div>
              <label htmlFor="monto" className="sr-only">
                {t.o8.montoLabel}
              </label>
              <div className="flex items-center gap-3 rounded-card-sm border-[1.5px] border-arena-400 bg-white px-5 shadow-soft focus-within:border-2 focus-within:border-calma-700">
                <input
                  id="monto"
                  inputMode="decimal"
                  className="num min-h-[72px] w-full bg-transparent text-3xl font-bold outline-none"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value.replace(/[^0-9.]/g, ""))}
                  style={{ boxShadow: "none" }}
                />
                <span className="text-lg font-semibold text-tinta-700">USDC</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                ["500", "500"],
                ["1,000", "1000"],
                ["2,000", "2000"],
                [t.o8.chipResto, String(Math.max(0, saldoApp - 200))],
              ].map(([label, v]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={monto === v}
                  onClick={() => setMonto(v)}
                  className={`min-h-touch rounded-full border-[1.5px] px-4 font-semibold ${
                    monto === v ? "border-calma-700 bg-calma-50 text-calma-700" : "border-arena-400 bg-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-tinta-700" aria-live="polite">
              {t.o8.quedan(formatUSDC(Math.max(0, saldoApp - montoNum)))}
            </p>
            <div className="mt-auto grid gap-2">
              {error && <InfoNote>{error}</InfoNote>}
              <button
                type="button"
                className="btn btn-primary"
                onClick={guardar}
                disabled={busy || montoNum <= 0 || montoNum > saldoApp}
                aria-busy={busy}
              >
                {busy ? (
                  <>
                    <Spinner /> {t.o8.cargando}
                  </>
                ) : (
                  t.o8.cta
                )}
              </button>
              <p className="text-center text-xs text-tinta-500">{t.global.costo}</p>
            </div>
          </>
        )}
      </Screen>
    </>
  );
}
