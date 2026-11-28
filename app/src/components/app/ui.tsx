"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { app } from "@/copy/app";
import { explainError } from "@/lib/vault";
import { moneyParts } from "@/lib/format";
import { useVault } from "@/lib/store";
import { Alert, Check, Copy, Info, PalmIcon } from "./icons";

export function Spinner({ label }: { label?: string }) {
  return (
    <>
      <span className="ma-spin" aria-hidden="true" />
      {label && <span className="ma-sr">{label}</span>}
    </>
  );
}

/** Botón con estado de envío: deshabilitado y con giro mientras espera. */
export function Button({
  children,
  busy,
  busyLabel = "Enviando…",
  variant = "primary",
  size,
  block,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  busyLabel?: string;
  variant?: "primary" | "tinta" | "light" | "outline" | "ghost" | "on-azul";
  size?: "sm" | "lg";
  block?: boolean;
}) {
  return (
    <button
      type="button"
      className={`ma-btn ma-btn--${variant} ${size ? `ma-btn--${size}` : ""} ${block ? "ma-btn--block" : ""} ${className}`}
      disabled={busy || rest.disabled}
      aria-busy={busy || undefined}
      {...rest}
    >
      {busy ? (
        <>
          <Spinner />
          <span>{busyLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function Money({ value, size = "xl", className = "" }: { value: number; size?: "xl" | "lg" | "md"; className?: string }) {
  const { entero, centavos } = moneyParts(value);
  return (
    <span className={`ma-amount ma-amount--${size} ${className}`}>
      ${entero}
      <span className="cents">{centavos}</span>
    </span>
  );
}

export function Skeleton({ w = "100%", h = 16, r, className = "" }: { w?: number | string; h?: number | string; r?: number; className?: string }) {
  return <span className={`ma-skel ${className}`} style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />;
}

export function PracticePill({ long = false }: { long?: boolean }) {
  const { client } = useVault();
  return (
    <Link
      href="/app/cuenta#modo-practica"
      className="ma-pill ma-pill--practica"
      title={client?.mode === "mock" ? app.practica.simulador : app.practica.corto}
    >
      <span className="dot" aria-hidden="true" />
      {long ? app.practica.pillLargo : app.practica.pill}
      <span className="ma-sr">: {client?.mode === "mock" ? app.practica.simulador : app.practica.corto}</span>
    </Link>
  );
}

export function Note({
  tone = "info",
  title,
  children,
  actions,
  className = "",
}: {
  tone?: "info" | "ojo" | "error" | "ok" | "on-azul";
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const Icon = tone === "error" ? Alert : tone === "ok" ? Check : tone === "ojo" ? Alert : Info;
  return (
    <div className={`ma-note ma-note--${tone} ${className}`} role={tone === "error" ? "alert" : undefined}>
      <Icon />
      <div>
        {title && <b>{title} </b>}
        {children}
        {actions && <div className="ma-note__actions">{actions}</div>}
      </div>
    </div>
  );
}

/** Error que dice qué pasó y qué sigue, con reintento opcional. */
export function ErrorNote({ error, onRetry, extra }: { error: unknown; onRetry?: () => void; extra?: ReactNode }) {
  if (!error) return null;
  const e = explainError(error);
  const sig = (error as { signature?: string })?.signature;
  return (
    <Note
      tone={e.tono === "calma" ? "info" : "error"}
      title={e.titulo}
      actions={
        <>
          {onRetry && (
            <button type="button" className="ma-link" onClick={onRetry}>
              Intentar de nuevo
            </button>
          )}
          {extra}
        </>
      }
    >
      {e.detalle}
      {sig && <span className="ma-small ma-muted"> Código: {sig.slice(0, 8)}…</span>}
    </Note>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="ma-empty">
      <div className="ma-empty__art" aria-hidden="true">
        <PalmIcon className="palm" />
        <span className="badge" />
      </div>
      <h2 className="ma-h2">{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Success({
  title,
  children,
  tone = "azul",
}: {
  title: string;
  children?: ReactNode;
  tone?: "azul" | "frenado";
}) {
  return (
    <div className={`ma-success ${tone === "frenado" ? "ma-success--frenado" : ""}`}>
      <div className="ma-success__art" aria-hidden="true">
        <PalmIcon className="palm" />
        <span className="check">
          <Check />
        </span>
      </div>
      <h1 className="ma-title" tabIndex={-1} data-autofocus>
        {title}
      </h1>
      {children && <div className="ma-lead">{children}</div>}
    </div>
  );
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
}

/** Avatar: iniciales si hay nombre; si no, la palma. */
export function Avatar({ name, size, soft, icon }: { name?: string; size?: "sm" | "lg"; soft?: boolean; icon?: string }) {
  const ini = name ? initialsOf(name) : "";
  return (
    <span className={`ma-avatar ${size ? `ma-avatar--${size}` : ""} ${soft ? "ma-avatar--soft" : ""}`} aria-hidden="true">
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} alt="" />
      ) : ini ? (
        ini
      ) : (
        <PalmIcon />
      )}
    </span>
  );
}

export function CopyButton({ value, label = "Copiar", done = "Copiado" }: { value: string; label?: string; done?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="ma-btn ma-btn--outline ma-btn--sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setOk(true);
          setTimeout(() => setOk(false), 1800);
        } catch {
          /* sin permiso de portapapeles: el texto sigue visible para copiarlo a mano */
        }
      }}
    >
      {ok ? <Check /> : <Copy />}
      <span aria-live="polite">{ok ? done : label}</span>
    </button>
  );
}

export function Steps({ step, total, label }: { step: number; total: number; label: string }) {
  return (
    <div className="ma-steps">
      <div
        className="ma-steps__bar"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={`Paso ${step} de ${total}: ${label}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i + 1 < step ? "is-done" : i + 1 === step ? "is-now" : ""} />
        ))}
      </div>
      <p className="ma-steps__label">
        <span>
          Paso {step} de {total}
        </span>
        <span>{label}</span>
      </p>
    </div>
  );
}
