"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { t } from "@/copy/es-PE";
import { useShell } from "./app-shell";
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

/**
 * Encabezado mínimo de la app (05-app-movil.md): volver (cuando aplica) + título de la pantalla
 * + chip Modo práctica. Queda fijo arriba; lo que se desplaza es <Screen>.
 * - `brand`: símbolo + título (Inicio, P1).
 * - `back.historial`: vuelve a la pantalla anterior si se llegó navegando dentro de la app
 *   (P4 y P5 se abren desde Inicio, Movimientos, Seguridad o el aviso de Telegram); si se entró
 *   por un enlace directo, va a `back.href`.
 * - El título es <h1> solo con `h1` (las pantallas de foco ya tienen su propio <h1> grande).
 */
export function TopBar({
  back,
  title,
  brand = false,
  h1 = false,
}: {
  back?: { href: string; label: string; historial?: boolean };
  title?: string;
  brand?: boolean;
  h1?: boolean;
}) {
  const TitleTag = h1 ? "h1" : "p";
  return (
    <header className="app-header">
      <div className="flex min-h-14 items-center gap-1">
        {back && <BackButton {...back} />}
        {brand && title ? (
          <div className="-ml-1 inline-flex min-h-touch items-center gap-2 px-1">
            <AwantaSymbol size={30} />
            <TitleTag className="wordmark text-[22px]">{title}</TitleTag>
          </div>
        ) : brand ? (
          <Link href="/" className="-ml-1 inline-flex min-h-touch items-center gap-2 rounded-md px-1">
            <AwantaSymbol size={30} />
            <span className="wordmark text-[22px]">awanta</span>
          </Link>
        ) : (
          title && (
            <TitleTag className={`min-w-0 truncate ${back ? "text-lg font-bold" : "app-titulo"}`}>{title}</TitleTag>
          )
        )}
        <div className="ml-auto shrink-0">
          <PracticeChip />
        </div>
      </div>
    </header>
  );
}

function BackButton({ href, label, historial = false }: { href: string; label: string; historial?: boolean }) {
  const router = useRouter();
  const { puedeVolver } = useShell();
  const cls =
    "-ml-2 inline-flex min-h-touch min-w-touch shrink-0 items-center gap-1 rounded-md pl-1.5 pr-2 font-semibold text-tinta-700 hover:text-tinta-900";
  if (historial && puedeVolver) {
    return (
      <button type="button" className={cls} onClick={() => router.back()}>
        <IconBack size={22} />
        {t.nav.volver}
      </button>
    );
  }
  return (
    <Link href={href} className={cls}>
      <IconBack size={22} />
      {label}
    </Link>
  );
}

/** Lo que se desplaza en cada pantalla. Recuerda la posición por ruta (estado de pestaña persistente). */
export function Screen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const target = scrollMemo.get(pathname) ?? 0;
    let listo = target === 0;
    if (!listo) {
      el.scrollTop = target;
      listo = Math.abs(el.scrollTop - target) < 2;
    }
    // Hasta que la persona toque, una posición recortada (pantalla aún cargando) no se guarda.
    const marcar = () => {
      listo = true;
    };
    const guardar = () => {
      if (listo) scrollMemo.set(pathname, el.scrollTop);
    };
    el.addEventListener("scroll", guardar, { passive: true });
    for (const ev of ["pointerdown", "wheel", "touchstart", "keydown"]) el.addEventListener(ev, marcar, { passive: true });
    return () => {
      el.removeEventListener("scroll", guardar);
      for (const ev of ["pointerdown", "wheel", "touchstart", "keydown"]) el.removeEventListener(ev, marcar);
    };
  }, [pathname]);
  return (
    <main ref={ref} id="contenido" tabIndex={-1} className={`app-scroll flex flex-col gap-4 pb-8 pt-2 outline-none ${className}`}>
      {children}
    </main>
  );
}

const scrollMemo = new Map<string, number>();

/** Lleva al inicio de la pantalla (los pasos del onboarding comparten ruta). */
export function scrollPantallaArriba() {
  document.getElementById("contenido")?.scrollTo({ top: 0 });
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
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-calma-700 font-bold text-white"
    >
      {letters || "?"}
    </span>
  );
}
