"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@/copy/es-PE";
import { formatHoraSalida, formatRemaining } from "@/lib/format";
import { useNow } from "@/lib/store";
import { ArcoEspera } from "./arco";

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
}: {
  pedidoEl: string;
  saleEl: string;
  size?: "lg" | "sm";
  onDone?: () => void;
  /** Compatibilidad: horas de la regla (ya no cambia el dibujo; el arco usa el progreso real). */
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

  // El arco-tapa se llena de lúcuma a medida que pasa la espera (identidad «La Tapa»).
  return (
    <div
      className="tarjeta grid gap-1 px-4 pb-5 pt-6 text-center"
      role="timer"
      aria-label={`${t.p4.saleEn} ${r.spoken}, el ${hora}`}
    >
      <ArcoEspera progreso={progress}>
        <p className="text-[15px] text-tinta-700">{t.p4.saleEn}</p>
        <p className="num saldo text-[2.5rem] leading-[1.05] text-tinta-900" aria-hidden="true">
          {r.parts.map(([v, u]) => (
            <span key={u} className="whitespace-nowrap">
              {v}
              <span className="ml-0.5 mr-2 font-ui text-[18px] font-bold tracking-normal text-tinta-700 last:mr-0">{u}</span>
            </span>
          ))}
        </p>
      </ArcoEspera>
      <p className="font-semibold text-espera-txt">{hora}</p>
      <span className="sr-only-live" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
