"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@/copy/es-PE";
import { formatHoraSalida, formatRemaining } from "@/lib/format";
import { useNow } from "@/lib/store";
import { Estiron } from "./estiron";

/**
 * Cuenta regresiva (03-components §4). Siempre muestra la hora exacta de salida.
 * Fuente de verdad: `saleEl` (executable_at de la cadena), no el reloj del navegador.
 * aria-live anuncia cada 10 s en Modo práctica; el texto completo va en aria-label.
 */
export function Countdown({
  pedidoEl,
  saleEl,
  size = "lg",
  onDone,
  aes,
}: {
  pedidoEl: string;
  saleEl: string;
  size?: "lg" | "sm";
  onDone?: () => void;
  /**
   * P4: horas de espera de la regla. Debajo del contador se muestran esas «a» y se apaga una
   * por cada hora que pasa (en Modo práctica, cada 60 s ÷ horas). Decorativas (aria-hidden):
   * el contador y la hora exacta ya dicen el dato. Reemplazan la barra de progreso.
   */
  aes?: number;
}) {
  const now = useNow(1000);
  const sale = new Date(saleEl).getTime();
  const pedido = new Date(pedidoEl).getTime();
  const remaining = now === null ? sale - pedido : sale - now;
  const r = formatRemaining(remaining);
  const progress = now === null ? 0 : Math.min(1, Math.max(0, (now - pedido) / (sale - pedido)));
  const hora = formatHoraSalida(new Date(sale));
  const done = now !== null && remaining <= 0;

  const [announce, setAnnounce] = useState("");
  const lastAnnounce = useRef(0);
  useEffect(() => {
    if (now === null) return;
    if (now - lastAnnounce.current >= 10_000) {
      lastAnnounce.current = now;
      // Anuncio espaciado para lectores de pantalla (no en cada segundo).
      setAnnounce(`${t.p4.saleEn} ${r.spoken}`);
    }
  }, [now, r.spoken]);

  const firedDone = useRef(false);
  useEffect(() => {
    if (done && !firedDone.current) {
      firedDone.current = true;
      onDone?.();
    }
  }, [done, onDone]);

  if (size === "sm") {
    return <span className="num">{r.short}</span>;
  }

  return (
    <div
      className="rounded-lg border border-arena-200 bg-white p-4 text-center shadow-1"
      role="timer"
      aria-label={`${t.p4.saleEn} ${r.spoken}, el ${hora}`}
    >
      <p className="text-tinta-700">{t.p4.saleEn}</p>
      <p className="num saldo text-[3.5rem] leading-[1.05] text-tinta-900" aria-hidden="true">
        {r.parts.map(([v, u]) => (
          <span key={u}>
            {v}
            <span className="ml-1 mr-2.5 font-ui text-[22px] font-semibold tracking-normal text-tinta-700 last:mr-0">{u}</span>
          </span>
        ))}
      </p>
      {aes ? (
        <div className="mx-auto my-3 max-w-[340px]">
          <Estiron
            horas={aes}
            size="inline"
            decorativa
            className="estiron-centro"
            encendidas={Math.ceil((1 - progress) * aes - 1e-9)}
          />
        </div>
      ) : (
        <div className="my-3 h-2 overflow-hidden rounded-full bg-arena-100" aria-hidden="true">
          <div
            className="h-full rounded-full bg-espera-400 transition-[width] duration-1000 ease-linear"
            style={{ width: `${Math.max(2, progress * 100)}%` }}
          />
        </div>
      )}
      <p className="font-semibold text-espera-txt">{hora}</p>
      <span className="sr-only-live" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
