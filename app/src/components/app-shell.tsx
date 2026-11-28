"use client";

// Shell móvil de la app (docs/design/redesign/05-app-movil.md).
// - Un marco de teléfono: en el celular ocupa toda la pantalla; en escritorio es un teléfono
//   centrado de 430 px (no se estira).
// - Encabezado arriba (lo pone cada pantalla con <TopBar>), contenido que se desplaza (<Screen>)
//   y la barra inferior fija con 4 destinos, solo en las pantallas de pestaña y sus detalles.
// - Transición breve al cambiar de pantalla (instante, 160 ms): fundido entre pestañas,
//   deslizamiento corto al entrar o salir de una pantalla de tarea. Sin bucles.
//   Con prefers-reduced-motion todo queda estático.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { t } from "@/copy/es-PE";
import { useVault } from "@/lib/store";
import { IconDots, IconHome, IconList, IconShield } from "./icons";

export const RUTAS = {
  inicio: "/app/inicio",
  movimientos: "/app/movimientos",
  seguridad: "/app/seguridad",
  mas: "/app/mas",
} as const;

const TABS = [
  { href: RUTAS.inicio, label: t.nav.inicio, Icon: IconHome, es: (p: string) => p === RUTAS.inicio },
  {
    href: RUTAS.movimientos,
    label: t.nav.movimientos,
    Icon: IconList,
    // El recibo es el detalle de un movimiento: la barra lo muestra dentro de Movimientos.
    es: (p: string) => p === RUTAS.movimientos || p.startsWith("/app/recibo/"),
  },
  { href: RUTAS.seguridad, label: t.nav.seguridad, Icon: IconShield, es: (p: string) => p === RUTAS.seguridad },
  { href: RUTAS.mas, label: t.nav.mas, Icon: IconDots, es: (p: string) => p === RUTAS.mas || p.startsWith("/app/mas/") },
] as const;

const RAICES: string[] = Object.values(RUTAS);

/** 0 = pestaña · 1 = detalle o tarea · -1 = flujo lineal sin barra (P1, onboarding). */
function nivel(p: string): number {
  if (RAICES.includes(p)) return 0;
  if (p === "/app" || p.startsWith("/app/crear")) return -1;
  return 1;
}

type Mov = "ninguno" | "tab" | "adelante" | "atras";

function movimiento(de: string, a: string): Mov {
  const n0 = nivel(de);
  const n1 = nivel(a);
  if (n0 === 0 && n1 === 0) return "tab";
  if (n1 > n0) return "adelante";
  if (n1 < n0) return "atras";
  return "tab";
}

const ShellContext = createContext<{ puedeVolver: boolean }>({ puedeVolver: false });
export const useShell = () => useContext(ShellContext);

/** Pantallas que necesitan un baúl: sin baúl, vuelven a la bienvenida (P1). */
export function useBaul() {
  const ctx = useVault();
  const router = useRouter();
  useEffect(() => {
    if (!ctx.loading && !ctx.vault) router.replace("/app");
  }, [ctx.loading, ctx.vault, router]);
  return ctx;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [nav, setNav] = useState<{ path: string; mov: Mov; pasos: number }>({ path: pathname, mov: "ninguno", pasos: 0 });
  // Ajuste de estado durante el render (patrón de React): la dirección depende de la ruta anterior.
  if (nav.path !== pathname) setNav({ path: pathname, mov: movimiento(nav.path, pathname), pasos: nav.pasos + 1 });
  const conBarra = TABS.some((tab) => tab.es(pathname));

  return (
    <ShellContext.Provider value={{ puedeVolver: nav.pasos > 0 }}>
      <div className="app-marco">
        <div className="app-telefono">
          <div key={pathname} className="pantalla" data-mov={nav.mov}>
            {children}
          </div>
          {conBarra && <BottomNav pathname={pathname} />}
        </div>
      </div>
    </ShellContext.Provider>
  );
}

/** Barra inferior: 4 destinos, ícono + etiqueta, aria-current en el activo y un badge discreto
 *  en Movimientos mientras haya retiros en espera (el aviso no se pierde al cambiar de pestaña). */
function BottomNav({ pathname }: { pathname: string }) {
  const { vault } = useVault();
  const enEspera = vault?.retiros.filter((r) => r.estado === "esperando").length ?? 0;
  return (
    <nav aria-label={t.nav.label} className="app-nav">
      <ul>
        {TABS.map(({ href, label, Icon, es }) => {
          const activo = es(pathname);
          const badge = href === RUTAS.movimientos && enEspera > 0;
          return (
            <li key={href}>
              <Link href={href} aria-current={activo ? "page" : undefined} className="app-nav-item">
                <span className="app-nav-icono" aria-hidden="true">
                  <Icon size={24} strokeWidth={activo ? 2.3 : 2} />
                  {badge && <span className="app-nav-badge">{enEspera}</span>}
                </span>
                <span>{label}</span>
                {badge && <span className="sr-only">, {t.nav.enEspera(enEspera)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
