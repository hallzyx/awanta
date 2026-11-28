"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getVaultClient, type VaultClient } from "./vault";
import type { VaultState, WalletInfo } from "./types";

interface VaultContextValue {
  client: VaultClient;
  /** true hasta leer el estado por primera vez: nunca mostrar "0" mientras carga. */
  loading: boolean;
  vault: VaultState | null;
  wallet: WalletInfo | null;
  refresh: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => getVaultClient(), []);
  const [loading, setLoading] = useState(true);
  const [vault, setVault] = useState<VaultState | null>(null);
  const [wallet, setWallet] = useState<WalletInfo | null>(null);

  const refresh = useCallback(async () => {
    const [v, w] = await Promise.all([client.getVault(), client.getWallet()]);
    setVault(v);
    setWallet(w);
    setLoading(false);
  }, [client]);

  useEffect(() => {
    // Primera lectura del estado guardado en el navegador (sistema externo).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    return client.subscribe(() => void refresh());
  }, [client, refresh]);

  const value = useMemo(() => ({ client, loading, vault, wallet, refresh }), [client, loading, vault, wallet, refresh]);
  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault debe usarse dentro de <VaultProvider>");
  return ctx;
}

/** Reloj que avanza cada `intervalMs`. Devuelve null en el servidor para evitar desajustes de hidratación. */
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
