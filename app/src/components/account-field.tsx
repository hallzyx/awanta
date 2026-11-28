"use client";

import { useId, useState } from "react";
import { t } from "@/copy/es-PE";
import { isSolanaAddress, ult4 } from "@/lib/format";
import { IconCheck, IconInfo } from "./icons";

export interface AccountValue {
  nombre: string;
  direccion: string;
}

export type AccountError = "nombre" | "formato" | "misma" | null;

export function validateAccount(v: AccountValue, ownAddress?: string): { nombre: AccountError; dir: AccountError } {
  const nombreOk = v.nombre.trim().length >= 2 && v.nombre.trim().length <= 24;
  const dir = v.direccion.trim();
  let dirErr: AccountError = null;
  if (dir && !isSolanaAddress(dir)) dirErr = "formato";
  else if (dir && ownAddress && dir === ownAddress) dirErr = "misma";
  return { nombre: nombreOk ? null : "nombre", dir: dirErr };
}

/**
 * Campo de cuenta con nombre (03-components §3): nombre primero, dirección después.
 * Tras pegar, resalta los últimos 4 caracteres, que son los que la persona reconocerá.
 */
export function AccountField({
  value,
  onChange,
  ownAddress,
  exampleAddress,
  nameLabel = t.o4.nombreLabel,
  nameHelp = t.o4.nombreAyuda,
  required = true,
  showErrors,
}: {
  value: AccountValue;
  onChange: (v: AccountValue) => void;
  ownAddress?: string;
  exampleAddress?: string;
  nameLabel?: string;
  nameHelp?: string;
  required?: boolean;
  showErrors?: boolean;
}) {
  const id = useId();
  const [touchedName, setTouchedName] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const errs = validateAccount(value, ownAddress);
  const dir = value.direccion.trim();
  const dirValid = dir.length > 0 && errs.dir === null;
  const showNameErr = (touchedName || showErrors) && errs.nombre && (required || value.nombre.length > 0);

  const setDir = (d: string) => {
    onChange({ ...value, direccion: d.trim() });
    if (isSolanaAddress(d.trim())) {
      setHighlight(true);
      window.setTimeout(() => setHighlight(false), 1000);
    }
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setDir(text);
    } catch {
      document.getElementById(`${id}-dir`)?.focus();
    }
  };

  return (
    <div className="grid gap-4">
      <div>
        <label htmlFor={`${id}-nombre`} className="label">
          {nameLabel} {required && <span aria-hidden="true">*</span>}
        </label>
        <input
          id={`${id}-nombre`}
          className="field"
          value={value.nombre}
          maxLength={24}
          autoComplete="off"
          required={required}
          aria-invalid={showNameErr ? true : undefined}
          aria-describedby={`${id}-nombre-help`}
          onBlur={() => setTouchedName(true)}
          onChange={(e) => onChange({ ...value, nombre: e.target.value })}
        />
        <p id={`${id}-nombre-help`} className="help">
          {showNameErr ? <span className="text-tinta-900">{t.o4.errNombre}</span> : nameHelp}
        </p>
      </div>

      <div>
        <label htmlFor={`${id}-dir`} className="label">
          {t.o4.dirLabel} {required && <span aria-hidden="true">*</span>}
        </label>
        <input
          id={`${id}-dir`}
          className="field num font-mono text-sm"
          value={value.direccion}
          placeholder={t.o4.dirPlaceholder}
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="off"
          inputMode="text"
          required={required}
          aria-invalid={errs.dir ? true : undefined}
          aria-describedby={`${id}-dir-msg`}
          onChange={(e) => setDir(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary btn-auto min-h-touch px-4 text-sm" onClick={paste}>
            {t.o4.pegar}
          </button>
          {exampleAddress && (
            <button
              type="button"
              className="btn btn-secondary btn-auto min-h-touch px-4 text-sm"
              onClick={() => setDir(exampleAddress)}
            >
              {t.o4.ejemplo}
            </button>
          )}
        </div>
        <div id={`${id}-dir-msg`} className="mt-2" aria-live="polite">
          {dirValid && (
            <p className="flex items-center gap-2 text-calma-700">
              <IconCheck size={18} />
              <span>
                {t.o4.valido("").replace("…", "")}
                <b
                  className={`num rounded px-1 transition-colors duration-calm ${highlight ? "bg-calma-100" : ""}`}
                >
                  …{ult4(dir)}
                </b>
              </span>
            </p>
          )}
          {errs.dir && (
            <p className="flex items-start gap-2 rounded-md bg-espera-100 p-3 text-tinta-900">
              <IconInfo size={18} className="mt-0.5 shrink-0" />
              {errs.dir === "formato" ? t.o4.errFormato : t.o4.errMisma}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
