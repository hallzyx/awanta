"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getVaultClient, type VaultClient } from "./vault";
import type { Movement, VaultState, WalletInfo } from "./types";

interface VaultContextValue {
  client: VaultClient | null;
  /** True until the first read. Screens must not flash $0 while this is true. */
  loading: boolean;
  vault: VaultState | null;
  wallet: WalletInfo | null;
  /** Read error (offline, or a busy RPC). The last good state is kept. */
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
      // Simulator only: `?demo=1` loads the sample vault for deterministic screenshots.
      if (c.mode === "mock" && new URLSearchParams(window.location.search).get("demo") === "1") {
        (c as unknown as { seed(): void }).seed();
      }
      try {
        await c.restore();
      } catch {
        /* no previous session */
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
    // First read of the vault. The source is the network or the simulator, not React state.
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

/** Clock that ticks every `intervalMs`. Null on the server so hydration does not mismatch. */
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
