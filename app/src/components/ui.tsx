"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { t } from "@/copy/es-PE";
import { AwantaSymbol } from "./brand";
import { IconBack, IconInfo, IconX } from "./icons";

/** Hoja / modal con <dialog> nativo: foco atrapado, Esc cierra y el foco vuelve al disparador. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  dismissable = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  dismissable?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissable) onClose();
      }}
      onClick={(e) => {
        if (dismissable && e.target === ref.current) onClose();
      }}
    >
      <div className="p-5 pb-6 sm:p-6">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 id={titleId} className="pt-2 text-xl font-semibold">
            {title}
          </h2>
          {dismissable && (
            <button
              type="button"
              onClick={onClose}
              className="-mr-2 grid min-h-touch min-w-touch place-items-center rounded-md text-tinta-700 hover:bg-arena-100"
              aria-label={t.global.cerrar}
            >
              <IconX />
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Chip fijo «Modo práctica». Al tocarlo explica qué significa (03-components §6). */
export function PracticeChip() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="chip chip-practica min-h-touch px-3"
        aria-haspopup="dialog"
      >
        <span className="chip-dot" aria-hidden="true" />
        {t.global.practicaChip}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t.global.practicaChip}>
        <p className="text-md text-tinta-700">{t.global.practicaHoja}</p>
        <p className="mt-3 rounded-md bg-practica-100 p-3 text-practica-700">{t.global.practicaSimulado}</p>
        <button type="button" className="btn btn-primary mt-5" onClick={() => setOpen(false)}>
          {t.global.entendido}
        </button>
      </Sheet>
    </>
  );
}

/** Barra superior de 56 px: marca o «← Mi baúl» + chip Modo práctica. */
export function TopBar({ back, title }: { back?: { href: string; label: string }; title?: string }) {
  return (
    <header className="flex min-h-14 items-center justify-between gap-2 py-1">
      {back ? (
        <Link
          href={back.href}
          className="-ml-2 inline-flex min-h-touch items-center gap-1.5 rounded-md px-2 font-semibold text-tinta-700 hover:text-tinta-900"
        >
          <IconBack size={20} />
          {back.label}
        </Link>
      ) : (
        <Link href="/" className="-ml-1 inline-flex min-h-touch items-center gap-2 rounded-md px-1">
          <AwantaSymbol size={30} />
          <span className="font-display text-xl font-semibold tracking-[-0.01em]">{title ?? "awanta"}</span>
        </Link>
      )}
      <PracticeChip />
    </header>
  );
}

export function Screen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <main id="contenido" className={`flex flex-1 flex-col gap-4 pb-10 pt-2 ${className}`}>
      {children}
    </main>
  );
}

/** Mensaje informativo (errores técnicos): tinta sobre espera-100, nunca rojo. */
export function InfoNote({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div role="status" className="flex items-start gap-3 rounded-md bg-espera-100 p-3 text-tinta-900">
      <IconInfo size={20} className="mt-0.5 shrink-0" />
      <div className="flex-1">
        <p>{children}</p>
        {action}
      </div>
    </div>
  );
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-md bg-arena-100 ${className}`} />;
}

/** Avatar con iniciales del destino (44 px). */
export function DestAvatar({ name }: { name: string }) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-calma-700 font-bold text-white"
    >
      {letters || "?"}
    </span>
  );
}
