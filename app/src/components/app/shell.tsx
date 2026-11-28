"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { app } from "@/copy/app";
import { Wordmark } from "@/components/landing/wordmark";
import { useVault } from "@/lib/store";
import { shortAddress } from "@/lib/format";
import { ArrowDown, ArrowUp, Back, Chest, Close, Cord, KnobIcon, PalmIcon, Person } from "./icons";
import { Sheet } from "./sheet";
import { ToastProvider } from "./toast";
import { Avatar, PracticePill } from "./ui";
import { InstallSetup } from "./install";

const TABS = [
  { href: "/app/inicio", label: app.nav.baul, Icon: Chest },
  { href: "/app/movimientos", label: app.nav.movimientos, Icon: Cord },
  { href: "/app/reglas", label: app.nav.reglas, Icon: KnobIcon },
  { href: "/app/cuenta", label: app.nav.cuenta, Icon: Person },
];
const TAB_PATHS = new Set(TABS.map((t) => t.href));
const ACTIONS = [
  { href: "/app/guardar", ...app.acciones.guardar, Icon: ArrowDown, cls: "" },
  { href: "/app/sacar", ...app.acciones.sacar, Icon: ArrowUp, cls: "" },
  { href: "/app/salvar", ...app.acciones.salvo, Icon: PalmIcon, cls: "salvo" },
];

export type Chrome = "tabs" | "task" | "bare";

function chromeFor(path: string, hasVault: boolean): Chrome {
  if (path === "/app" || path === "/app/" || (!hasVault && (path.startsWith("/app/crear") || path.startsWith("/app/retiro")))) return "bare";
  if (TAB_PATHS.has(path)) return "tabs";
  return "task";
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/app";
  const { vault, wallet } = useVault();
  const chrome = chromeFor(path, Boolean(vault));
  const [acts, setActs] = useState(false);

  return (
    <ToastProvider>
      <div className="ma ma-app" data-chrome={chrome}>
        {chrome !== "bare" && <SideNav path={path} walletLabel={wallet ? `${wallet.nombre} · ${shortAddress(wallet.direccion)}` : null} name={vault?.duena.nombre} />}
        <div className="ma-main">{children}</div>
        {chrome === "tabs" && (
          <nav className="ma-tabs" aria-label={app.nav.principal}>
            {TABS.slice(0, 2).map((t) => (
              <Tab key={t.href} {...t} active={path === t.href} />
            ))}
            <button type="button" className="ma-tab ma-tab--palm" aria-expanded={acts} aria-haspopup="dialog" onClick={() => setActs(true)}>
              <span className="ma-tab__btn">
                <PalmIcon />
              </span>
              <span>{app.nav.acciones}</span>
            </button>
            {TABS.slice(2).map((t) => (
              <Tab key={t.href} {...t} active={path === t.href} />
            ))}
          </nav>
        )}
        <Sheet open={acts} onClose={() => setActs(false)} title="¿Qué quieres hacer?">
          <ul className="ma-actsheet">
            {ACTIONS.map((a) => (
              <li key={a.href}>
                <Link href={a.href} className={a.cls} onClick={() => setActs(false)}>
                  <span className="ic">
                    <a.Icon />
                  </span>
                  <span>
                    <b>{a.t}</b>
                    <span className="sub">{a.s}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Sheet>
        <InstallSetup />
      </div>
    </ToastProvider>
  );
}

function Tab({ href, label, Icon, active }: { href: string; label: string; Icon: (p: object) => ReactNode; active: boolean }) {
  return (
    <Link href={href} className="ma-tab" aria-current={active ? "page" : undefined}>
      <Icon />
      <span>{label}</span>
      <span className="ma-tab__ind" aria-hidden="true" />
    </Link>
  );
}

function SideNav({ path, walletLabel, name }: { path: string; walletLabel: string | null; name?: string }) {
  return (
    <aside className="ma-side on-dark" aria-label="Awanta">
      <Link href="/app/inicio" className="ma-side__brand" aria-label="Awanta, ir a tu baúl">
        <Wordmark className="wm" title="" />
        <PalmIcon className="palm" />
      </Link>
      <nav aria-label={app.nav.principal}>
        <ul className="ma-side__nav">
          {TABS.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="ma-side__link" aria-current={path === t.href ? "page" : undefined}>
                <t.Icon />
                <span>{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="ma-side__actions" aria-label={app.nav.acciones}>
          {ACTIONS.map((a) => (
            <li key={a.href}>
              <Link
                href={a.href}
                className={`ma-side__action ${a.cls === "salvo" ? "ma-side__action--salvo" : ""}`}
                aria-current={path === a.href ? "page" : undefined}
              >
                <span className="ic">
                  <a.Icon />
                </span>
                <span>{a.t}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ma-side__foot">
        <PracticePill />
        {walletLabel && (
          <Link href="/app/cuenta" className="ma-side__wallet">
            <Avatar name={name} size="sm" />
            <span>
              {name || "Tu cuenta"}
              <span className="sub" style={{ display: "block" }}>
                {walletLabel}
              </span>
            </span>
          </Link>
        )}
      </div>
    </aside>
  );
}

/**
 * Encabezado de pantalla. En el celular es una barra compacta pegada arriba (volver/cerrar,
 * título); desde 1024 px es el título grande de la página.
 */
export function TopBar({
  title,
  back,
  close,
  onBack,
  end,
  width = "wide",
}: {
  title: string;
  /** Debe coincidir con el ancho del contenido para que el título quede alineado en escritorio. */
  width?: "wide" | "narrow" | "task";
  /** Volver dentro de la misma pantalla (pasos locales). */
  onBack?: () => void;
  /** Ruta de «volver» (flecha). */
  back?: string;
  /** Ruta de «cerrar» (X): tareas que se abandonan. */
  close?: string;
  end?: ReactNode;
}) {
  const router = useRouter();
  const target = back ?? close;
  return (
    <header className={`ma-top ma-top--${width}`}>
      {onBack ? (
        <button type="button" className="ma-iconbtn" aria-label="Volver" onClick={onBack}>
          <Back />
        </button>
      ) : target ? (
        <button
          type="button"
          className="ma-iconbtn"
          aria-label={close ? "Cerrar" : "Volver"}
          onClick={() => {
            if (back && window.history.length > 1) router.back();
            else router.push(target);
          }}
        >
          {close ? <Close /> : <Back />}
        </button>
      ) : null}
      <h1 className={`ma-top__title ${target || onBack ? "ma-top__title--center" : ""}`}>{title}</h1>
      {end ?? (target || onBack ? <span className="ma-top__spacer" /> : null)}
    </header>
  );
}

/** Las pantallas que necesitan un baúl: esqueleto mientras carga; si no hay sesión, a la entrada. */
export function useNeedVault(opts: { allowVisitor?: boolean } = {}) {
  const { loading, wallet, vault, readError } = useVault();
  const router = useRouter();
  useEffect(() => {
    // Con error de red no redirigimos: puede que el baúl exista y la red no respondió.
    if (loading || opts.allowVisitor || (readError && wallet)) return;
    if (!wallet) router.replace("/app");
    else if (!vault) router.replace("/app/crear");
  }, [loading, wallet, vault, router, opts.allowVisitor, readError]);
  return { ready: !loading && Boolean(vault), loading, readError: vault ? null : readError };
}
