"use client";

import Link from "next/link";
import { useCallback, useLayoutEffect, useMemo, useRef, useSyncExternalStore, type Ref } from "react";
import { useAppDict, useFmt, useLang } from "@/i18n/client";
import { nombreVisible } from "@/i18n/display";
import { avisoPractica, relojText, resumenEspera, scaledTick, scaledWait, type ScaledWait } from "@/lib/countdown";
import { formatRemaining, money, shortAddress } from "@/lib/format";
import { useNow, useVault } from "@/lib/store";
import type { PendingWithdrawal, PresetId } from "@/lib/types";

/** Cuerda de quipu: línea fina y un nudo que avanza con la espera; se cierra en lima al frenar. */
export function Cord({
  at,
  tone = "on-azul",
  tied,
  closed,
  live,
  className = "",
  ref,
}: {
  at: number;
  tone?: "on-azul" | "on-nube";
  tied?: boolean;
  closed?: boolean;
  /** La mueve la cuenta regresiva cuadro a cuadro (sin transición). */
  live?: boolean;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}) {
  return (
    <span
      ref={ref}
      className={`ma-cord ma-cord--${tone} ${tied ? "is-tied" : ""} ${closed ? "is-closed" : ""} ${live ? "is-live" : ""} ${className}`}
      style={{ ["--at" as string]: String(Math.min(1, Math.max(0, at))) }}
      aria-hidden="true"
    >
      <span className="ma-cord__done" />
      <span className="ma-cord__knot" />
    </span>
  );
}

/** Cuenta regresiva simple (cambios de reglas). Los retiros usan `Countdown`, escalado. */
export function useCountdown(desde: string, hasta: string) {
  const lang = useLang();
  const now = useNow(1000);
  const start = new Date(desde).getTime();
  const end = new Date(hasta).getTime();
  if (now === null) return { ready: false, vencido: false, at: 0, restante: null as ReturnType<typeof formatRemaining> | null };
  const total = Math.max(1, end - start);
  const at = Math.min(1, Math.max(0, (now - start) / total));
  return { ready: true, vencido: now >= end, at, restante: formatRemaining(end - now, lang) };
}

/**
 * `true` desde el instante en que la cadena deja enviar (executable_at). Se re-evalúa con un
 * temporizador a ese momento exacto y al volver a la pestaña: no re-renderiza nada mientras tanto.
 */
export function useWaitDone(saleEl: string): boolean {
  const fin = new Date(saleEl).getTime();
  const subscribe = useCallback(
    (notify: () => void) => {
      let t = 0;
      const arm = () => {
        window.clearTimeout(t);
        const d = fin - Date.now();
        if (d >= 0) {
          t = window.setTimeout(() => {
            notify();
            arm();
          }, Math.min(d + 1, 2 ** 31 - 1));
        }
      };
      const onVis = () => {
        notify();
        arm();
      };
      arm();
      document.addEventListener("visibilitychange", onVis);
      return () => {
        window.clearTimeout(t);
        document.removeEventListener("visibilitychange", onVis);
      };
    },
    [fin],
  );
  return useSyncExternalStore(
    subscribe,
    () => Date.now() >= fin,
    () => false,
  );
}

/** El modo que se usa para escalar: el del baúl que se mira (propio o ajeno). */
function useScaled(r: PendingWithdrawal, presetId?: PresetId | "personal"): ScaledWait {
  const { vault } = useVault();
  const modo = presetId ?? vault?.presetId ?? "personal";
  const { pedidoEl, saleEl, esperaCadenaSeg } = r;
  return useMemo(() => scaledWait({ pedidoEl, saleEl, esperaCadenaSeg }, modo), [pedidoEl, saleEl, esperaCadenaSeg, modo]);
}

const reduceQuery = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Contador escalado «hh:mm:ss» + relojito + cuerda. El texto, la cuerda y la fase de las agujas se
 * escriben directo en el DOM (requestAnimationFrame; cada 1 s con movimiento reducido), sin
 * re-renderizar React. Se detiene con la pestaña oculta. React solo re-renderiza al llegar a cero.
 */
export function Countdown({
  r,
  presetId,
  size = "md",
}: {
  r: PendingWithdrawal;
  presetId?: PresetId | "personal";
  size?: "xl" | "md";
}) {
  const t = useAppDict();
  const lang = useLang();
  const w = useScaled(r, presetId);
  const done = useWaitDone(r.saleEl);
  const textRef = useRef<HTMLSpanElement>(null);
  const cordRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const text = textRef.current;
    const cord = cordRef.current;
    const clock = clockRef.current;
    if (!text || !cord || !clock) return;
    if (done) {
      text.textContent = "00:00:00";
      cord.style.setProperty("--at", "1");
      return;
    }
    const reduce = reduceQuery();
    let raf = 0;
    let iv = 0;
    let lastText = "";
    let lastAt = -1;
    const paint = () => {
      const t = scaledTick(w, Date.now());
      const s = relojText(t.mostradoMs);
      if (s !== lastText) {
        text.textContent = s;
        lastText = s;
      }
      if (Math.abs(t.avance - lastAt) >= 0.0005 || t.listo) {
        cord.style.setProperty("--at", t.avance.toFixed(4));
        lastAt = t.avance;
      }
      return t.listo;
    };
    // Fase de las agujas: la minutera da una vuelta por cada hora MOSTRADA (3600 / factor s reales).
    const phase = () => {
      const elapsed = Math.max(0, (Date.now() - w.inicio) / 1000);
      const minT = 3600 / w.factor;
      const hrT = 43200 / w.factor;
      clock.style.setProperty("--min-d", `${-(elapsed % minT)}s`);
      clock.style.setProperty("--hr-d", `${-(elapsed % hrT)}s`);
    };
    const loop = () => {
      if (!paint()) raf = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(iv);
    };
    const start = () => {
      stop();
      if (document.visibilityState === "hidden") {
        clock.dataset.paused = "";
        return;
      }
      delete clock.dataset.paused;
      phase();
      if (paint()) return;
      if (reduce) iv = window.setInterval(() => paint() && window.clearInterval(iv), 1000);
      else raf = window.requestAnimationFrame(loop);
    };
    start();
    document.addEventListener("visibilitychange", start);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", start);
    };
  }, [w, done]);

  const aviso = avisoPractica(w, lang);
  return (
    <div className={`ma-count ma-count--${size}`} data-done={done || undefined}>
      <p className="ma-count__label" aria-hidden="true">
        {done ? t.reloj.yaPaso : t.reloj.saleEn}
      </p>
      <p className="ma-count__row" aria-hidden="true">
        <ClockGlyph ref={clockRef} factor={w.factor} done={done} />
        <span ref={textRef} className="ma-count__num">
          {done ? "00:00:00" : relojText(w.esperaMostradaSeg * 1000)}
        </span>
      </p>
      {!done && <p className="ma-sr">{resumenEspera(w, lang)}</p>}
      <p className="ma-sr" aria-live="polite">
        {done ? t.reloj.yaPasoLive : ""}
      </p>
      <Cord ref={cordRef} live at={done ? 1 : 0} />
      {aviso && !done && <p className="ma-count__note">{aviso}</p>}
    </div>
  );
}

/**
 * Relojito propio. Cada aguja es su propio <svg> girado con `transform` (capa del compositor):
 * la minutera da una vuelta por hora mostrada, así que gira más rápido cuanto mayor es el factor.
 * Al llegar a cero las agujas se apagan y aparece un check.
 */
function ClockGlyph({ factor, done, ref }: { factor: number; done: boolean; ref: Ref<HTMLSpanElement> }) {
  const style = {
    ["--min-t" as string]: `${(3600 / factor).toFixed(3)}s`,
    ["--hr-t" as string]: `${(43200 / factor).toFixed(3)}s`,
  };
  return (
    <span ref={ref} className="ma-clock" data-done={done || undefined} style={style}>
      <svg className="ma-clock__face" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="16" cy="16" r="13.5" strokeWidth="2.5" />
        <path d="M16 4.6v2.2M27.4 16h-2.2M16 27.4v-2.2M4.6 16h2.2" strokeWidth="2" className="ma-clock__ticks" />
        <path d="M10.5 16.6 14.3 20.3 21.6 12.4" strokeWidth="3" strokeLinejoin="round" className="ma-clock__check" />
      </svg>
      <svg className="ma-clock__hand ma-clock__hand--hr" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M16 16V10" strokeWidth="2.8" />
      </svg>
      <svg className="ma-clock__hand ma-clock__hand--min" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M16 16V6.6" strokeWidth="2.2" />
        <circle cx="16" cy="16" r="2" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

/**
 * Resumen de un retiro (inicio y movimientos). Enlaza al detalle, donde se frena o se envía.
 * El gesto de frenar vive en el detalle y en la tarjeta destacada del inicio.
 */
export function WaitSummary({
  r,
  href,
  presetId,
  children,
}: {
  r: PendingWithdrawal;
  href?: string;
  presetId?: PresetId | "personal";
  children?: React.ReactNode;
}) {
  const t = useAppDict();
  const fmt = useFmt();
  const esperando = r.estado === "esperando";
  const destino = nombreVisible(r.destino.nombre, t.chrome.tuBilletera);
  return (
    <section
      className={`ma-wait ${r.simulado && esperando ? "ma-wait--simulado" : ""} ${!esperando ? "ma-wait--done" : ""}`}
      aria-label={t.reloj.aria(money(r.monto), destino)}
    >
      {r.simulado && esperando && <span className="ma-wait__flag">{t.reloj.noFuiste}</span>}
      <p className="ma-wait__top">
        <span>{esperando ? (r.simulado ? t.reloj.alguienPidio : t.reloj.retiroEsperando) : labelEstado(r.estado, t)}</span>
        <b className="ma-amount ma-wait__monto">{money(r.monto)}</b>
      </p>
      {esperando ? (
        <Countdown r={r} presetId={presetId} />
      ) : (
        <Cord at={1} tone="on-nube" tied={r.estado === "frenado" || r.estado === "anulado"} closed={r.estado === "enviado"} />
      )}
      <p className="ma-wait__dest">
        {t.chrome.hacia} <b>{destino}</b> ({shortAddress(r.destino.direccion)}) · {esperando ? t.reloj.saleEl : t.reloj.pedidoEl}{" "}
        {fmt.fechaHora(new Date(esperando ? r.saleEl : r.pedidoEl)).replace(/\.$/, "")}.
        {esperando && ` ${t.reloj.puedenFrenar}`}
      </p>
      {children}
      {href && !children && (
        <Link href={href} className="ma-btn ma-btn--light ma-btn--block">
          {t.reloj.verDetalle}
        </Link>
      )}
    </section>
  );
}

export function labelEstado(e: PendingWithdrawal["estado"], t: ReturnType<typeof useAppDict>): string {
  return e === "frenado" ? t.estados.frenado : e === "enviado" ? t.estados.enviado : e === "anulado" ? t.estados.anulado : t.estados.esperando;
}
