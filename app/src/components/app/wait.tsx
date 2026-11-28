"use client";

import Link from "next/link";
import { useNow } from "@/lib/store";
import { formatFechaHora, formatRemaining, money, shortAddress } from "@/lib/format";
import type { PendingWithdrawal } from "@/lib/types";

/** Cuerda de quipu: línea fina y un nudo que avanza con la espera; se cierra en lima al frenar. */
export function Cord({
  at,
  tone = "on-azul",
  tied,
  closed,
  className = "",
}: {
  at: number;
  tone?: "on-azul" | "on-nube";
  tied?: boolean;
  closed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`ma-cord ma-cord--${tone} ${tied ? "is-tied" : ""} ${closed ? "is-closed" : ""} ${className}`}
      style={{ ["--at" as string]: String(Math.min(1, Math.max(0, at))) }}
      aria-hidden="true"
    >
      <span className="ma-cord__done" />
      <span className="ma-cord__knot" />
    </span>
  );
}

export function useCountdown(desde: string, hasta: string) {
  const now = useNow(1000);
  const start = new Date(desde).getTime();
  const end = new Date(hasta).getTime();
  if (now === null) return { ready: false, vencido: false, at: 0, restante: null as ReturnType<typeof formatRemaining> | null };
  const total = Math.max(1, end - start);
  const at = Math.min(1, Math.max(0, (now - start) / total));
  return { ready: true, vencido: now >= end, at, restante: formatRemaining(end - now) };
}

/**
 * Resumen de un retiro esperando (inicio y lista). Enlaza al detalle, donde se frena o se envía.
 * El gesto de frenar vive en el detalle y en la tarjeta destacada del inicio.
 */
export function WaitSummary({ r, href, children }: { r: PendingWithdrawal; href?: string; children?: React.ReactNode }) {
  const c = useCountdown(r.pedidoEl, r.saleEl);
  const esperando = r.estado === "esperando";
  return (
    <section
      className={`ma-wait ${r.simulado && esperando ? "ma-wait--simulado" : ""} ${!esperando ? "ma-wait--done" : ""}`}
      aria-label={`Retiro de ${money(r.monto)} a ${r.destino.nombre}`}
    >
      {r.simulado && esperando && <span className="ma-wait__flag">¿No fuiste tú? Frénalo aquí.</span>}
      <p className="ma-wait__top">
        <span>{esperando ? (r.simulado ? "Alguien pidió un retiro" : "Retiro esperando") : labelEstado(r.estado)}</span>
        {esperando && (
          <span aria-live="off">
            {c.vencido ? (
              <b>Ya puede salir</b>
            ) : (
              <>
                Sale en <b>{c.restante?.short ?? "…"}</b>
              </>
            )}
          </span>
        )}
      </p>
      <p className="ma-amount ma-amount--lg">{money(r.monto)}</p>
      <Cord at={esperando ? c.at : r.estado === "enviado" ? 1 : c.at} tone={esperando ? "on-azul" : "on-nube"} tied={r.estado === "frenado" || r.estado === "anulado"} closed={r.estado === "enviado"} />
      <p className="ma-wait__dest">
        Hacia <b>{r.destino.nombre}</b> ({shortAddress(r.destino.direccion)}) · {esperando ? "sale el" : "pedido el"}{" "}
        {formatFechaHora(new Date(esperando ? r.saleEl : r.pedidoEl)).replace(/\.$/, "")}.
        {esperando && " Tú o tu persona de confianza pueden frenarlo."}
      </p>
      {children}
      {href && !children && (
        <Link href={href} className="ma-btn ma-btn--light ma-btn--block">
          Ver detalle
        </Link>
      )}
    </section>
  );
}

export function labelEstado(e: PendingWithdrawal["estado"]): string {
  return e === "frenado" ? "Frenado" : e === "enviado" ? "Ya salió" : e === "anulado" ? "Sin efecto (pusiste todo a salvo)" : "Esperando";
}
