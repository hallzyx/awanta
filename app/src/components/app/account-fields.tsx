"use client";

import { useId, useSyncExternalStore } from "react";
import { useAppDict } from "@/i18n/client";
import { isSolanaAddress } from "@/lib/format";
import type { NamedAccount } from "@/lib/types";
import { Alert } from "./icons";

const noop = () => () => {};

export function addressError(
  direccion: string,
  opts: { notSameAs?: string; what?: string; pega?: string; noSolana?: string; noMisma?: (que: string) => string; estaCuenta?: string } = {},
): string | null {
  const d = direccion.trim();
  if (!d) return opts.pega ?? "Pega la dirección.";
  if (!isSolanaAddress(d)) return opts.noSolana ?? "Esa dirección no parece de Solana. Cópiala completa (32 a 44 letras y números).";
  if (opts.notSameAs && d === opts.notSameAs) return (opts.noMisma ?? ((q) => `${q} no puede ser la misma billetera con la que entras.`))(opts.what ?? opts.estaCuenta ?? "Esta cuenta");
  return null;
}

/** A human name plus an address (with Paste). The name is required so the address is recognizable later. */
export function AccountFields({
  value,
  onChange,
  showErrors,
  nameLabel,
  namePlaceholder,
  addressLabel,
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
  const t = useAppDict();
  const nameText = nameLabel ?? t.cuentaCampos.comoLaLlamas;
  const nameHint = namePlaceholder ?? t.cuentaCampos.ejCuenta;
  const addrText = addressLabel ?? t.cuentaCampos.dirCuenta;
  const id = useId();
  const addrErr = showErrors
    ? addressError(value.direccion, { notSameAs, what, pega: t.campos.pega, noSolana: t.campos.noSolana, noMisma: t.campos.noMisma, estaCuenta: t.campos.estaCuenta })
    : null;
  const nameErr = showErrors && !value.nombre.trim() ? t.campos.ponleNombre : null;
  const canPaste = useSyncExternalStore(
    noop,
    () => Boolean(navigator.clipboard?.readText),
    () => false,
  );
  return (
    <div className="ma-stack">
      <div className="ma-field">
        <label className="ma-label" htmlFor={`${id}-n`}>
          {nameText}
        </label>
        <input
          id={`${id}-n`}
          className="ma-input"
          value={value.nombre}
          maxLength={32}
          autoComplete="off"
          placeholder={nameHint}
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
          {addrText}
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
            placeholder={t.campos.placeholder}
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
              {t.campos.pegar}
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
