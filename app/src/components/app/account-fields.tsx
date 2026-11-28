"use client";

import { useId, useSyncExternalStore } from "react";
import { isSolanaAddress } from "@/lib/format";
import type { NamedAccount } from "@/lib/types";
import { Alert } from "./icons";

const noop = () => () => {};

export function addressError(direccion: string, opts: { notSameAs?: string; what?: string } = {}): string | null {
  const d = direccion.trim();
  if (!d) return "Pega la dirección.";
  if (!isSolanaAddress(d)) return "Esa dirección no parece de Solana. Cópiala completa (32 a 44 letras y números).";
  if (opts.notSameAs && d === opts.notSameAs) return `${opts.what ?? "Esta cuenta"} no puede ser la misma billetera con la que entras.`;
  return null;
}

/** Nombre humano + dirección (con «Pegar»). El nombre es obligatorio: así se reconoce después. */
export function AccountFields({
  value,
  onChange,
  showErrors,
  nameLabel = "¿Cómo la llamas?",
  namePlaceholder = "Ej.: Mi Binance",
  addressLabel = "Dirección",
  addressHelp,
  notSameAs,
  what,
}: {
  value: NamedAccount;
  onChange: (v: NamedAccount) => void;
  showErrors?: boolean;
  nameLabel?: string;
  namePlaceholder?: string;
  addressLabel?: string;
  addressHelp?: string;
  notSameAs?: string;
  what?: string;
}) {
  const id = useId();
  const addrErr = showErrors ? addressError(value.direccion, { notSameAs, what }) : null;
  const nameErr = showErrors && !value.nombre.trim() ? "Ponle un nombre para reconocerla." : null;
  const canPaste = useSyncExternalStore(
    noop,
    () => Boolean(navigator.clipboard?.readText),
    () => false,
  );
  return (
    <div className="ma-stack">
      <div className="ma-field">
        <label className="ma-label" htmlFor={`${id}-n`}>
          {nameLabel}
        </label>
        <input
          id={`${id}-n`}
          className="ma-input"
          value={value.nombre}
          maxLength={32}
          autoComplete="off"
          placeholder={namePlaceholder}
          aria-invalid={nameErr ? true : undefined}
          aria-describedby={nameErr ? `${id}-ne` : undefined}
          onChange={(e) => onChange({ ...value, nombre: e.target.value })}
        />
        {nameErr && (
          <p id={`${id}-ne`} className="ma-err">
            <Alert width={16} height={16} /> {nameErr}
          </p>
        )}
      </div>
      <div className="ma-field">
        <label className="ma-label" htmlFor={`${id}-a`}>
          {addressLabel}
        </label>
        {addressHelp && (
          <p id={`${id}-h`} className="ma-help">
            {addressHelp}
          </p>
        )}
        <div className="ma-inputwrap">
          <input
            id={`${id}-a`}
            className="ma-input ma-input--mono"
            value={value.direccion}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            placeholder="Ej.: 9xQe…7Kq2"
            aria-invalid={addrErr ? true : undefined}
            aria-describedby={[addressHelp ? `${id}-h` : "", addrErr ? `${id}-ae` : ""].filter(Boolean).join(" ") || undefined}
            onChange={(e) => onChange({ ...value, direccion: e.target.value.trim() })}
          />
          {canPaste && (
            <button
              type="button"
              className="ma-btn ma-btn--ghost ma-btn--sm"
              onClick={async () => {
                try {
                  const t = (await navigator.clipboard.readText()).trim();
                  if (t) onChange({ ...value, direccion: t });
                } catch {
                  /* sin permiso: se pega a mano */
                }
              }}
            >
              Pegar
            </button>
          )}
        </div>
        {addrErr && (
          <p id={`${id}-ae`} className="ma-err">
            <Alert width={16} height={16} /> {addrErr}
          </p>
        )}
      </div>
    </div>
  );
}
