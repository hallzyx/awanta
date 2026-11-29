"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useAppDict } from "@/i18n/client";
import { phantomBrowseLink, solflareBrowseLink } from "@/lib/solana/wallets";
import { useVault } from "@/lib/store";
import type { WalletInfo, WalletOption } from "@/lib/types";
import { Chevron, External, Wallet } from "./icons";
import { ErrorNote, Note, Spinner } from "./ui";

const noop = () => () => {};

/**
 * Sign-in choices. The sheet lists external Wallet Standard wallets only (Phantom, Solflare, …).
 * `only="practica"` still exists for callers, but nothing in the UI passes it: the practice key
 * is not offered. On a phone with no extension, the buttons open Phantom or Solflare.
 */
export function ConnectOptions({ onConnected, only }: { onConnected: (w: WalletInfo) => void; only?: "practica" | "externa" }) {
  const { client, refresh } = useVault();
  const t = useAppDict();
  const [options, setOptions] = useState<WalletOption[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const isMobile = useSyncExternalStore(noop, () => /android|iphone|ipad|ipod/i.test(navigator.userAgent), () => false);
  const href = useSyncExternalStore(noop, () => window.location.href, () => "https://awanta.app/app");

  useEffect(() => {
    if (!client) return;
    const read = () => setOptions(client.listWallets());
    read();
    return client.onWalletsChange(read);
  }, [client]);

  const go = async (id: string) => {
    if (!client) return;
    setBusy(id);
    setError(null);
    try {
      const w = await client.connect(id);
      await refresh();
      onConnected(w);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const externas = options.filter((o) => o.tipo === "externa");

  return (
    <div className="ma-stack">
      {only !== "practica" && (
        <>
          {externas.map((o) => (
            <button key={o.id} type="button" className="ma-option" onClick={() => go(o.id)} disabled={Boolean(busy)}>
              <span className="ma-avatar ma-avatar--soft" aria-hidden="true">
                {o.icono ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.icono} alt="" />
                ) : (
                  <Wallet />
                )}
              </span>
              <span className="ma-option__body">
                <span className="ma-option__title" style={{ display: "block" }}>
                  {o.nombre}
                </span>
                <span className="ma-option__sub" style={{ display: "block" }}>
                  {t.conectar.confirma}
                </span>
              </span>
              {busy === o.id ? <Spinner label={t.conectar.conectando} /> : <Chevron className="ma-item__chev" />}
            </button>
          ))}
          {externas.length === 0 &&
            (isMobile ? (
              <div className="ma-card ma-card--flat ma-stack ma-stack--sm">
                <p className="ma-h3">{t.conectar.movilT}</p>
                <p className="ma-small ma-muted">{t.conectar.movilS}</p>
                <div className="ma-row" style={{ flexWrap: "wrap" }}>
                  <a className="ma-btn ma-btn--outline ma-btn--sm" href={phantomBrowseLink(href)}>
                    {t.conectar.abrirPhantom} <External />
                  </a>
                  <a className="ma-btn ma-btn--outline ma-btn--sm" href={solflareBrowseLink(href)}>
                    {t.conectar.abrirSolflare} <External />
                  </a>
                </div>
              </div>
            ) : (
              <Note>
                {t.conectar.noHayA}
                <a className="ma-link" href="https://phantom.com/download" target="_blank" rel="noreferrer">
                  {t.conectar.instalarPhantom}
                </a>
              </Note>
            ))}
        </>
      )}
      <ErrorNote error={error} />
    </div>
  );
}
