"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAppDict } from "@/i18n/client";
import { Wordmark } from "@/components/landing/wordmark";
import { useVault } from "@/lib/store";
import { shortAddress } from "@/lib/format";
import { ArrowDown, ArrowUp, Back, Chest, Close, Cord, KnobIcon, PalmIcon, Person } from "./icons";
import { Sheet } from "./sheet";
import { ToastProvider } from "./toast";
import { Avatar } from "./ui";
import { InstallSetup } from "./install";

const TAB_HREFS = ["/app/home", "/app/activity", "/app/rules", "/app/account"] as const;
const TAB_PATHS = new Set<string>(TAB_HREFS);
const ACTION_HREFS = [
  { href: "/app/add", Icon: ArrowDown, cls: "" },
  { href: "/app/withdraw", Icon: ArrowUp, cls: "" },
  { href: "/app/safety", Icon: PalmIcon, cls: "salvo" },
] as const;

export type Chrome = "tabs" | "task" | "bare";

// "tabs" is the four main sections. "task" is a focused flow with a close or back control
// (add, withdraw, safety, receipt). "bare" is the door (/app), vault creation before a vault
// exists, and a trusted person opening /app/withdrawal without a vault of their own.
function chromeFor(path: string, hasVault: boolean): Chrome {
  if (path === "/app" || path === "/app/" || (!hasVault && (path.startsWith("/app/create") || path.startsWith("/app/withdrawal")))) return "bare";
  if (TAB_PATHS.has(path)) return "tabs";
  return "task";
}

function useChrome() {
  const t = useAppDict();
  const tabs = [
    { href: TAB_HREFS[0], label: t.nav.baul, Icon: Chest },
    { href: TAB_HREFS[1], label: t.nav.movimientos, Icon: Cord },
    { href: TAB_HREFS[2], label: t.nav.reglas, Icon: KnobIcon },
    { href: TAB_HREFS[3], label: t.nav.cuenta, Icon: Person },
  ];
  const actions = [
    { ...ACTION_HREFS[0], t: t.acciones.guardar.t, s: t.acciones.guardar.s },
    { ...ACTION_HREFS[1], t: t.acciones.sacar.t, s: t.acciones.sacar.s },
    { ...ACTION_HREFS[2], t: t.acciones.salvo.t, s: t.acciones.salvo.s },
  ];
  return { t, tabs, actions };
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/app";
  const { vault, wallet } = useVault();
  const { t, tabs, actions } = useChrome();
  const chrome = chromeFor(path, Boolean(vault));
  const [acts, setActs] = useState(false);

  return (
    <ToastProvider>
      <div className="ma ma-app" data-chrome={chrome}>
        {chrome !== "bare" && <SideNav path={path} walletLabel={wallet ? `${wallet.nombre} · ${shortAddress(wallet.direccion)}` : null} name={vault?.duena.nombre} tabs={tabs} actions={actions} />}
        <div className="ma-main">{children}</div>
        {chrome === "tabs" && (
          <nav className="ma-tabs" aria-label={t.nav.principal}>
            {tabs.slice(0, 2).map((tab) => (
              <Tab key={tab.href} {...tab} active={path === tab.href} />
            ))}
            <button type="button" className="ma-tab ma-tab--palm" aria-expanded={acts} aria-haspopup="dialog" onClick={() => setActs(true)}>
              <span className="ma-tab__btn">
                <PalmIcon />
              </span>
              <span>{t.nav.acciones}</span>
            </button>
            {tabs.slice(2).map((tab) => (
              <Tab key={tab.href} {...tab} active={path === tab.href} />
            ))}
          </nav>
        )}
        <Sheet open={acts} onClose={() => setActs(false)} title={t.chrome.queQuieres}>
          <ul className="ma-actsheet">
            {actions.map((a) => (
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

function SideNav({
  path,
  walletLabel,
  name,
  tabs,
  actions,
}: {
  path: string;
  walletLabel: string | null;
  name?: string;
  tabs: { href: string; label: string; Icon: (p: object) => ReactNode }[];
  actions: { href: string; t: string; cls: string; Icon: (p: object) => ReactNode }[];
}) {
  const t = useAppDict();
  return (
    <aside className="ma-side on-dark" aria-label="Awanta">
      <Link href="/app/home" className="ma-side__brand" aria-label={t.chrome.irBaul}>
        <Wordmark className="wm" title="" />
        <PalmIcon className="palm" />
      </Link>
      <nav aria-label={t.nav.principal}>
        <ul className="ma-side__nav">
          {tabs.map((tab) => (
            <li key={tab.href}>
              <Link href={tab.href} className="ma-side__link" aria-current={path === tab.href ? "page" : undefined}>
                <tab.Icon />
                <span>{tab.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="ma-side__actions" aria-label={t.nav.acciones}>
          {actions.map((a) => (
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
        {walletLabel && (
          <Link href="/app/account" className="ma-side__wallet">
            <Avatar name={name} size="sm" />
            <span>
              {name || t.chrome.tuCuenta}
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
 * Screen header. On a phone it is a compact sticky bar (back or close, plus the title).
 * From 1024 px it is the page's large title.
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
  /** Must match the content width so the desktop title lines up with the page. */
  width?: "wide" | "narrow" | "task";
  /** Go back inside this screen (local steps, no route change). */
  onBack?: () => void;
  /** Route for the back arrow. Uses history when there is one, otherwise this href. */
  back?: string;
  /** Route for the close icon. Tasks the person can abandon (add, withdraw, safety). */
  close?: string;
  end?: ReactNode;
}) {
  const router = useRouter();
  const t = useAppDict();
  const target = back ?? close;
  return (
    <header className={`ma-top ma-top--${width}`}>
      {onBack ? (
        <button type="button" className="ma-iconbtn" aria-label={t.comun.volver} onClick={onBack}>
          <Back />
        </button>
      ) : target ? (
        <button
          type="button"
          className="ma-iconbtn"
          aria-label={close ? t.chrome.cerrar : t.comun.volver}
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

/** Screens that need a vault. Skeleton while loading. No wallet → /app. Wallet but no vault → /app/create. */
export function useNeedVault(opts: { allowVisitor?: boolean } = {}) {
  const { loading, wallet, vault, readError } = useVault();
  const router = useRouter();
  useEffect(() => {
    // A network error does not redirect. The vault may exist and the RPC may simply have failed.
    if (loading || opts.allowVisitor || (readError && wallet)) return;
    if (!wallet) router.replace("/app");
    else if (!vault) router.replace("/app/create");
  }, [loading, wallet, vault, router, opts.allowVisitor, readError]);
  return { ready: !loading && Boolean(vault), loading, readError: vault ? null : readError };
}
