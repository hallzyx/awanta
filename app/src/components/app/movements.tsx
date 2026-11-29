"use client";

import Link from "next/link";
import { useAppDict, useFmt } from "@/i18n/client";
import { detalleVisible, nombreVisible } from "@/i18n/display";
import { money } from "@/lib/format";
import type { Movement, MovementKind } from "@/lib/types";
import { Chevron } from "./icons";
import { Skeleton } from "./ui";

/** "+" entered the vault, "−" left it, no sign means no tokens moved (a stop, a rule change). */
export function signOf(t: MovementKind): "+" | "-" | "" {
  if (t === "guardado") return "+";
  if (t === "al_toque" || t === "enviado" || t === "a_salvo") return "-";
  return "";
}

function subOf(m: Movement, t: ReturnType<typeof useAppDict>, hora: string, lang: ReturnType<typeof useFmt>["lang"]): string {
  if (m.detalle) return `${detalleVisible(m.detalle, t, lang)} · ${hora}`;
  if (m.destino) {
    const hacia = m.tipo === "pedido" || m.tipo === "frenado" ? t.chrome.hacia : t.chrome.a;
    return `${hacia} ${nombreVisible(m.destino.nombre, t.chrome.tuBilletera)} · ${hora}`;
  }
  if (m.quien && m.quien !== "Tú") return `${m.quien} · ${hora}`;
  return hora;
}

export function MovementRow({ m }: { m: Movement }) {
  const t = useAppDict();
  const fmt = useFmt();
  const sign = signOf(m.tipo);
  const hora = fmt.hora(new Date(m.creadoEl));
  return (
    <Link href={`/app/receipt/${encodeURIComponent(m.id)}`} className="ma-item">
      <span className="ma-mov__knot" data-t={m.tipo} aria-hidden="true">
        <i />
      </span>
      <span className="ma-item__body">
        <span className="ma-item__title" style={{ display: "block" }}>
          {t.movs.tipos[m.tipo]}
        </span>
        <span className="ma-item__sub" style={{ display: "block" }}>
          {subOf(m, t, hora, fmt.lang)}
        </span>
      </span>
      {m.monto !== undefined && (
        <span className={`ma-item__end ${sign === "+" ? "ma-plus" : ""}`}>
          {sign === "+" ? "+" : sign === "-" ? "−" : ""}
          {money(m.monto)}
          {sign === "" && <span className="ma-sr"> {t.chrome.noMovio}</span>}
        </span>
      )}
      <Chevron className="ma-item__chev" />
    </Link>
  );
}

/** Activity grouped by day ("Today", "Yesterday", a date). Each finished row opens its receipt. */
export function MovementList({ items, limit, grouped = true }: { items: Movement[]; limit?: number; grouped?: boolean }) {
  const fmt = useFmt();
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
    const day = fmt.dia(new Date(m.creadoEl));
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
