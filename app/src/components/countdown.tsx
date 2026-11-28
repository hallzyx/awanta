"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@/copy/es-PE";
import { formatHoraSalida, formatRemaining } from "@/lib/format";
import { useNow } from "@/lib/store";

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
      // eslint-disable-next-line react-hooks/set-state-in-effect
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
      <p className="num text-4xl font-bold tracking-[-0.02em] text-tinta-900" aria-hidden="true">
        {r.parts.map(([v, u]) => (
          <span key={u}>
            {v}
            <span className="ml-1 mr-2 text-[22px] font-semibold text-tinta-700 last:mr-0">{u}</span>
          </span>
        ))}
      </p>
      <div className="my-3 h-2 overflow-hidden rounded-full bg-arena-100" aria-hidden="true">
        <div
          className="h-full rounded-full bg-espera-400 transition-[width] duration-1000 ease-linear"
          style={{ width: `${Math.max(2, progress * 100)}%` }}
        />
      </div>
      <p className="text-tinta-700">{hora}</p>
      <span className="sr-only-live" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
