// Add (/app/add). Deposits test USDC from the connected wallet into the vault, or shows
// the vault address so someone else can send to it. A deposit is not a withdrawal: it needs
// no wait and no daily limit.

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Qr } from "@/components/app/qr";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { useToast } from "@/components/app/toast";
import { Button, CopyButton, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { useAppDict } from "@/i18n/client";
import { money, parseMonto, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";
import type { FundResult } from "@/lib/vault";

export default function GuardarPage() {
  const g = useAppDict().guardar;
  const pedirLabel = useAppDict().comun.pidiendo;
  const { ready } = useNeedVault();
  const { vault, wallet, client, refresh } = useVault();
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<"billetera" | "recibir">("billetera");
  const [raw, setRaw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [fundBusy, setFundBusy] = useState(false);
  const [fundError, setFundError] = useState<unknown>(null);
  const [faucetOff, setFaucetOff] = useState(false);

  if (!ready || !vault || !wallet) {
    return (
      <>
        <TopBar width="task" title={g.titulo} close="/app/home" />
        <main id="contenido" className="ma-content ma-content--task">
          <div className="ma-task" aria-busy="true">
            <Skeleton h={48} r={24} />
            <Skeleton h={160} r={24} />
          </div>
        </main>
      </>
    );
  }

  const enBilletera = wallet.saldoUsdc ?? 0;
  const monto = parseMonto(raw);
  const valido = Number.isFinite(monto) && monto > 0;
  const noAlcanza = valido && monto > enBilletera + 1e-9;

  const guardar = async () => {
    if (!client || !valido || noAlcanza) return;
    setBusy(true);
    setError(null);
    try {
      const m = await client.deposit(monto);
      router.push(`/app/receipt/${encodeURIComponent(m.id)}`);
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  const pedir = async () => {
    if (!client) return;
    setFundBusy(true);
    setFundError(null);
    try {
      const r: FundResult = await client.fund({ usdc: true });
      await refresh();
      if (r.usdc === "ok") toast({ msg: g.llegaron });
      else if (r.usdc === "apagado") setFaucetOff(true);
      else setFundError(new Error("faucet"));
    } catch (e) {
      setFundError(e);
    } finally {
      setFundBusy(false);
    }
  };

  const chips = [10, 50, 100, enBilletera].filter((x, i, a) => x > 0 && x <= enBilletera && a.indexOf(x) === i);

  return (
    <>
        <TopBar width="task" title={g.titulo} close="/app/home" />
      <main id="contenido" className="ma-content ma-content--task" tabIndex={-1}>
        <div className="ma-task">
          <div className="ma-seg" role="tablist" aria-label={g.como} style={{ justifySelf: "center" }}>
            <button type="button" role="tab" aria-selected={tab === "billetera"} aria-controls="p-billetera" id="t-billetera" onClick={() => setTab("billetera")}>
              {g.desdeBilletera}
            </button>
            <button type="button" role="tab" aria-selected={tab === "recibir"} aria-controls="p-recibir" id="t-recibir" onClick={() => setTab("recibir")}>
              {g.recibir}
            </button>
          </div>

          {tab === "billetera" ? (
            <section id="p-billetera" role="tabpanel" aria-labelledby="t-billetera" className="ma-stack">
              {enBilletera <= 0 ? (
                <div className="ma-card ma-stack">
                  <h1 className="ma-h2">{g.sinUsdcT}</h1>
                  <p className="ma-muted">{g.sinUsdc(`${wallet.nombre} (${shortAddress(wallet.direccion)})`)}</p>
                  {!faucetOff && (
                    <Button onClick={pedir} busy={fundBusy} busyLabel={g.pidiendoUsdc}>
                      {g.pedirUsdc}
                    </Button>
                  )}
                  <ErrorNote error={fundError} onRetry={pedir} />
                  {faucetOff && <FaucetOff address={wallet.direccion} />}
                </div>
              ) : (
                <>
                  <div className="ma-card ma-stack" style={{ paddingBottom: 16 }}>
                    <label htmlFor="monto" className="ma-label" style={{ textAlign: "center" }}>
                      {g.cuanto}
                    </label>
                    <div className="ma-amountin">
                      <span aria-hidden="true">$</span>
                      <input
                        id="monto"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0"
                        style={{ width: `${Math.max(1, raw.length) + 0.4}ch` }}
                        value={raw}
                        onChange={(e) => setRaw(e.target.value.replace(/[^\d.,]/g, ""))}
                        aria-describedby="g-info"
                        aria-invalid={noAlcanza || undefined}
                        onKeyDown={(e) => e.key === "Enter" && guardar()}
                      />
                    </div>
                    <div className="ma-chips" aria-label={g.rapidos}>
                      {chips.map((c) => (
                        <button key={c} type="button" className="ma-chip" aria-pressed={valido && Math.abs(monto - c) < 0.005} onClick={() => setRaw(String(c))}>
                          {c === enBilletera ? g.todo(money(c)) : money(c)}
                        </button>
                      ))}
                    </div>
                    <p id="g-info" className="ma-small ma-muted" style={{ textAlign: "center" }}>
                      {g.enBilletera(money(enBilletera))}
                    </p>
                  </div>
                  {noAlcanza && (
                    <Note tone="error" title={g.noAlcanzaT}>
                      {g.noAlcanza(money(enBilletera))}
                    </Note>
                  )}
                  <ErrorNote error={error} onRetry={guardar} />
                  <div className="ma-task__foot">
                    <Button size="lg" block onClick={guardar} disabled={!valido || noAlcanza} busy={busy} busyLabel={client?.mode === "devnet" ? g.confirmandoDevnet : g.guardando}>
                      {valido ? g.guardarX(money(monto)) : g.titulo}
                    </Button>
                    <button type="button" className="ma-link ma-small" style={{ justifySelf: "center" }} onClick={pedir} disabled={fundBusy}>
                      {fundBusy ? pedirLabel : g.pedirMas}
                    </button>
                    {faucetOff && <FaucetOff address={wallet.direccion} />}
                    <ErrorNote error={fundError} />
                  </div>
                </>
              )}
            </section>
          ) : (
            <section id="p-recibir" role="tabpanel" aria-labelledby="t-recibir" className="ma-stack">
              <h1 className="ma-h2">{g.dirT}</h1>
              <p className="ma-muted">{g.dir}</p>
              <Qr value={vault.direccion} label={g.qr} />
              <p className="ma-mono" style={{ textAlign: "center" }}>
                {vault.direccion}
              </p>
              <div style={{ justifySelf: "center" }}>
                <CopyButton value={vault.direccion} label={g.copiarDir} />
              </div>
              <Note tone="ojo" title={g.soloDevnetT}>
                {g.soloDevnet}
              </Note>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

function FaucetOff({ address }: { address: string }) {
  const g = useAppDict().guardar;
  return (
    <Note title={g.grifoOffT}>
      {g.grifoOff}
      <span className="ma-mono" style={{ display: "block", marginTop: 6 }}>
        {address}
      </span>
      <span style={{ display: "block", marginTop: 8 }}>
        <CopyButton value={address} label={g.copiarMia} />
      </span>
    </Note>
  );
}
