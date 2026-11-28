"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getVaultClient, type VaultClient } from "./vault";
import type { Movement, VaultState, WalletInfo } from "./types";

interface VaultContextValue {
  client: VaultClient | null;
  /** true hasta la primera lectura: nunca mostrar «$0» mientras carga. */
  loading: boolean;
  vault: VaultState | null;
  wallet: WalletInfo | null;
  /** Error de lectura (sin red, RPC saturado). El último estado bueno se conserva. */
  readError: unknown;
  activity: Movement[] | null;
  activityError: unknown;
  refresh: () => Promise<void>;
  refreshActivity: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

const POLL_MS = 15_000;

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [client, setClient] = useState<VaultClient | null>(null);
  const [loading, setLoading] = useState(true);
  const [vault, setVault] = useState<VaultState | null>(null);
  const [wallet, setWallet] = useState<WalletInfo | null>(null);
  const [readError, setReadError] = useState<unknown>(null);
  const [activity, setActivity] = useState<Movement[] | null>(null);
  const [activityError, setActivityError] = useState<unknown>(null);
  const inflight = useRef<Promise<void> | null>(null);

  useEffect(() => {
    let alive = true;
    void getVaultClient().then(async (c) => {
      if (!alive) return;
      // Simulador: `?demo=1` carga el baúl de ejemplo (capturas deterministas, demo sin red).
      if (c.mode === "mock" && new URLSearchParams(window.location.search).get("demo") === "1") {
        (c as unknown as { seed(): void }).seed();
      }
      try {
        await c.restore();
      } catch {
        /* sin sesión previa */
      }
      if (alive) setClient(c);
    });
    return () => {
      alive = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!client) return;
    if (inflight.current) return inflight.current;
    const run = (async () => {
      try {
        const w = await client.getWallet();
        setWallet(w);
        const v = w ? await client.getVault() : null;
        setVault(v);
        setReadError(null);
      } catch (e) {
        setReadError(e);
      } finally {
        setLoading(false);
        inflight.current = null;
      }
    })();
    inflight.current = run;
    return run;
  }, [client]);

  const refreshActivity = useCallback(async () => {
    if (!client) return;
    try {
      setActivity(await client.getActivity());
      setActivityError(null);
    } catch (e) {
      setActivityError(e);
    }
  }, [client]);

  useEffect(() => {
    if (!client) return;
    // Primera lectura del baúl (sistema externo: la red o el simulador).
    void refresh();
    const off = client.subscribe(() => {
      void refresh();
      void refreshActivity();
    });
    const offWallets = client.onWalletsChange(() => void refresh());
    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = window.setInterval(tick, client.mode === "devnet" ? POLL_MS : 5_000);
    const onFocus = () => tick();
    window.addEventListener("focus", onFocus);
    return () => {
      off();
      offWallets();
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [client, refresh, refreshActivity]);

  const value = useMemo(
    () => ({
      client,
      loading: loading || !client,
      vault,
      wallet,
      readError,
      activity,
      activityError,
      refresh,
      refreshActivity,
    }),
    [client, loading, vault, wallet, readError, activity, activityError, refresh, refreshActivity],
  );
  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault debe usarse dentro de <VaultProvider>");
  return ctx;
}

/** Reloj que avanza cada `intervalMs`. null en el servidor para evitar desajustes de hidratación. */
export function useNow(intervalMs = 1000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
