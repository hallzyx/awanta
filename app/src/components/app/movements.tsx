"use client";

import Link from "next/link";
import { formatDia, formatHora, money } from "@/lib/format";
import type { Movement, MovementKind } from "@/lib/types";
import { Chevron } from "./icons";
import { Skeleton } from "./ui";

export const MOV_TEXT: Record<MovementKind, string> = {
  creado: "Creaste tu baúl",
  guardado: "Guardaste",
  al_toque: "Sacaste al toque",
  pedido: "Pediste un retiro",
  frenado: "Retiro frenado",
  enviado: "Salió un retiro",
  a_salvo: "Pusiste todo a salvo",
  regla_pedida: "Pediste aflojar tus reglas",
  regla_aplicada: "Cambio de reglas aplicado",
  regla_cancelada: "Cambio de reglas cancelado",
  regla_endurecida: "Endureciste tus reglas",
};

/** + entra al baúl · − sale · sin signo: no movió plata. */
export function signOf(t: MovementKind): "+" | "-" | "" {
  if (t === "guardado") return "+";
  if (t === "al_toque" || t === "enviado" || t === "a_salvo") return "-";
  return "";
}

function subOf(m: Movement): string {
  const h = formatHora(new Date(m.creadoEl));
  if (m.detalle) return `${m.detalle} · ${h}`;
  if (m.destino) return `${m.tipo === "pedido" || m.tipo === "frenado" ? "Hacia" : "A"} ${m.destino.nombre} · ${h}`;
  if (m.quien && m.quien !== "Tú") return `${m.quien} · ${h}`;
  return h;
}

export function MovementRow({ m }: { m: Movement }) {
  const sign = signOf(m.tipo);
  return (
    <Link href={`/app/recibo/${encodeURIComponent(m.id)}`} className="ma-item">
      <span className="ma-mov__knot" data-t={m.tipo} aria-hidden="true">
        <i />
      </span>
      <span className="ma-item__body">
        <span className="ma-item__title" style={{ display: "block" }}>
          {MOV_TEXT[m.tipo]}
        </span>
        <span className="ma-item__sub" style={{ display: "block" }}>
          {subOf(m)}
        </span>
      </span>
      {m.monto !== undefined && (
        <span className={`ma-item__end ${sign === "+" ? "ma-plus" : ""}`}>
          {sign === "+" ? "+" : sign === "-" ? "−" : ""}
          {money(m.monto)}
          {sign === "" && <span className="ma-sr"> (no movió plata)</span>}
        </span>
      )}
      <Chevron className="ma-item__chev" />
    </Link>
  );
}

/** Lista agrupada por día («Hoy», «Ayer», «27 nov»): la cuerda del baúl. */
export function MovementList({ items, limit, grouped = true }: { items: Movement[]; limit?: number; grouped?: boolean }) {
  const list = limit ? items.slice(0, limit) : items;
  if (!grouped) {
    return (
      <ul className="ma-list">
        {list.map((m) => (
          <li key={m.id}>
            <MovementRow m={m} />
          </li>
        ))}
      </ul>
    );
  }
  const groups: { day: string; items: Movement[] }[] = [];
  for (const m of list) {
    const day = formatDia(new Date(m.creadoEl));
    const g = groups[groups.length - 1];
    if (g && g.day === day) g.items.push(m);
    else groups.push({ day, items: [m] });
  }
  return (
    <div>
      {groups.map((g) => (
        <section key={g.day} aria-label={g.day}>
          <h3 className="ma-day">{g.day}</h3>
          <ul className="ma-list">
            {g.items.map((m) => (
              <li key={m.id}>
                <MovementRow m={m} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function MovementSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="ma-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="ma-item" style={{ cursor: "default" }}>
          <Skeleton w={40} h={40} r={20} />
          <span className="ma-item__body" style={{ display: "grid", gap: 8 }}>
            <Skeleton w="55%" h={14} />
            <Skeleton w="35%" h={12} />
          </span>
          <Skeleton w={64} h={16} />
        </li>
      ))}
    </ul>
  );
}
