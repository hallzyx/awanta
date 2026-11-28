"use client";

import { useState } from "react";
import { explorerTx } from "@/lib/solana/config";
import { formatFechaHora, money, shortAddress } from "@/lib/format";
import type { Movement } from "@/lib/types";
import { External, PalmIcon, Share, ArrowDown, ArrowUp, Check, KnobIcon, Chest } from "./icons";
import { MOV_TEXT, signOf } from "./movements";
import { CopyButton, Note } from "./ui";

const HEAD: Partial<Record<Movement["tipo"], string>> = {
  frenado: "Retiro frenado",
  a_salvo: "Todo está a salvo",
  guardado: "Guardado en tu baúl",
  al_toque: "Salió al toque",
  enviado: "El retiro salió",
  pedido: "Retiro pedido",
  creado: "Baúl creado",
};

function HeadIcon({ t }: { t: Movement["tipo"] }) {
  if (t === "frenado" || t === "a_salvo") return <PalmIcon />;
  if (t === "guardado") return <ArrowDown />;
  if (t === "al_toque" || t === "enviado") return <ArrowUp />;
  if (t === "creado") return <Chest />;
  if (t.startsWith("regla")) return <KnobIcon />;
  return <Check />;
}

/** Recibo compartible: monto, destino con nombre, hora, quién y código verificable en devnet. */
export function Receipt({ m }: { m: Movement }) {
  const [shared, setShared] = useState(false);
  const title = HEAD[m.tipo] ?? MOV_TEXT[m.tipo];
  const sign = signOf(m.tipo);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const share = async () => {
    const text = `${title}${m.monto !== undefined ? `: ${money(m.monto)}` : ""} · Awanta (Modo práctica, plata de prueba)`;
    try {
      if (navigator.share) await navigator.share({ title: "Recibo de Awanta", text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShared(true);
      }
    } catch {
      /* cancelado */
    }
  };
  return (
    <article className="ma-receipt" aria-labelledby="recibo-t">
      <header className={`ma-receipt__head ma-receipt__head--${m.tipo} on-dark`}>
        <span className="ma-receipt__icon" aria-hidden="true">
          <HeadIcon t={m.tipo} />
        </span>
        <h1 id="recibo-t" className="ma-h2" tabIndex={-1} data-autofocus>
          {title}
        </h1>
        {m.monto !== undefined && (
          <p className="ma-amount ma-amount--lg">
            {sign === "-" ? "−" : sign}
            {money(m.monto)}
          </p>
        )}
        <span className="ma-pill ma-pill--on-azul">{m.red === "devnet" ? "Modo práctica · devnet" : "Simulador · sin red"}</span>
      </header>
      <div className="ma-receipt__cut" aria-hidden="true" />
      <dl className="ma-receipt__rows">
        {m.destino && (
          <div>
            <dt>{m.tipo === "a_salvo" ? "Fue a" : "Destino"}</dt>
            <dd>
              {m.destino.nombre} <span className="ma-muted">({shortAddress(m.destino.direccion)})</span>
            </dd>
          </div>
        )}
        {m.detalle && (
          <div>
            <dt>Cambio</dt>
            <dd>{m.detalle}</dd>
          </div>
        )}
        {m.quien && (
          <div>
            <dt>{m.tipo === "frenado" ? "Lo frenó" : "Quién"}</dt>
            <dd>{m.quien}</dd>
          </div>
        )}
        {m.pedidoEl && (
          <div>
            <dt>Se pidió</dt>
            <dd>{formatFechaHora(new Date(m.pedidoEl))}</dd>
          </div>
        )}
        <div>
          <dt>Fecha</dt>
          <dd>{formatFechaHora(new Date(m.creadoEl))}</dd>
        </div>
        <div>
          <dt>Código</dt>
          <dd className="ma-mono">{m.firma ? `${m.firma.slice(0, 10)}…${m.firma.slice(-6)}` : m.id}</dd>
        </div>
      </dl>
      <div className="ma-receipt__foot">
        {m.firma ? (
          <>
            <a href={explorerTx(m.firma)} target="_blank" rel="noreferrer" className="ma-btn ma-btn--outline ma-btn--block">
              <External />
              Ver prueba pública
            </a>
            <p className="ma-small ma-muted">
              Esto queda en un registro público que nadie puede borrar. Se ve técnico; no tienes que entenderlo, es tu prueba.
            </p>
          </>
        ) : (
          <Note>Es un recibo del simulador: no hay prueba pública porque no pasó por la red.</Note>
        )}
        <div className="ma-row" style={{ flexWrap: "wrap" }}>
          <button type="button" className="ma-btn ma-btn--primary" onClick={share} style={{ flex: 1 }}>
            <Share />
            {shared ? "Enlace copiado" : "Compartir recibo"}
          </button>
          {m.firma && <CopyButton value={m.firma} label="Copiar código" />}
        </div>
      </div>
    </article>
  );
}
