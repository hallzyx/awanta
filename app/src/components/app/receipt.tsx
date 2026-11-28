"use client";

import { useState } from "react";
import { useAppDict, useFmt, useLang } from "@/i18n/client";
import { detalleVisible, nombreVisible } from "@/i18n/display";
import { explorerTx } from "@/lib/solana/config";
import { money, shortAddress } from "@/lib/format";
import type { Movement } from "@/lib/types";
import { External, PalmIcon, Share, ArrowDown, ArrowUp, Check, KnobIcon, Chest } from "./icons";
import { signOf } from "./movements";
import { CopyButton, Note } from "./ui";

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
  const t = useAppDict();
  const lang = useLang();
  const fmt = useFmt();
  const [shared, setShared] = useState(false);
  const title = (m.tipo in t.movs.heads ? t.movs.heads[m.tipo as keyof typeof t.movs.heads] : undefined) ?? t.movs.tipos[m.tipo];
  const sign = signOf(m.tipo);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const share = async () => {
    const text = m.monto !== undefined ? t.movs.shareText(title, money(m.monto)) : t.movs.shareTextSin(title);
    try {
      if (navigator.share) await navigator.share({ title: t.movs.compartirTitulo, text, url });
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
        <span className="ma-pill ma-pill--on-azul">{m.red === "devnet" ? t.movs.pillDevnet : t.movs.pillMock}</span>
      </header>
      <div className="ma-receipt__cut" aria-hidden="true" />
      <dl className="ma-receipt__rows">
        {m.destino && (
          <div>
            <dt>{m.tipo === "a_salvo" ? t.movs.fueA : t.movs.destino}</dt>
            <dd>
              {nombreVisible(m.destino.nombre, t.chrome.tuBilletera)} <span className="ma-muted">({shortAddress(m.destino.direccion)})</span>
            </dd>
          </div>
        )}
        {m.detalle && (
          <div>
            <dt>{t.movs.cambio}</dt>
            <dd>{detalleVisible(m.detalle, t, lang)}</dd>
          </div>
        )}
        {m.quien && (
          <div>
            <dt>{m.tipo === "frenado" ? t.movs.loFreno : t.movs.quien}</dt>
            <dd>{m.quien}</dd>
          </div>
        )}
        {m.pedidoEl && (
          <div>
            <dt>{t.movs.sePidio}</dt>
            <dd>{fmt.fechaHora(new Date(m.pedidoEl))}</dd>
          </div>
        )}
        <div>
          <dt>{t.movs.fecha}</dt>
          <dd>{fmt.fechaHora(new Date(m.creadoEl))}</dd>
        </div>
        <div>
          <dt>{t.movs.codigo}</dt>
          <dd className="ma-mono">{m.firma ? `${m.firma.slice(0, 10)}…${m.firma.slice(-6)}` : m.id}</dd>
        </div>
      </dl>
      <div className="ma-receipt__foot">
        {m.firma ? (
          <>
            <a href={explorerTx(m.firma)} target="_blank" rel="noreferrer" className="ma-btn ma-btn--outline ma-btn--block">
              <External />
              {t.movs.prueba}
            </a>
            <p className="ma-small ma-muted">{t.movs.pruebaPie}</p>
          </>
        ) : (
          <Note>{t.movs.simuladorNota}</Note>
        )}
        <div className="ma-row" style={{ flexWrap: "wrap" }}>
          <button type="button" className="ma-btn ma-btn--primary" onClick={share} style={{ flex: 1 }}>
            <Share />
            {shared ? t.movs.enlaceCopiado : t.movs.compartir}
          </button>
          {m.firma && <CopyButton value={m.firma} label={t.movs.copiarCodigo} />}
        </div>
      </div>
    </article>
  );
}
