"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { LangLinks } from "@/components/lang-switch";
import { useAppDict, useLang } from "@/i18n/client";
import { switchHref } from "@/i18n/config";
import { Chevron, Download, External, Help, Logout, Soles, Telegram } from "@/components/app/icons";
import { useInstall } from "@/components/app/install";
import { Sheet } from "@/components/app/sheet";
import { TopBar, useNeedVault } from "@/components/app/shell";
import { useToast } from "@/components/app/toast";
import { Avatar, Button, CopyButton, ErrorNote, Note, Skeleton } from "@/components/app/ui";
import { explorerAddress, telegramLink } from "@/lib/solana/config";
import { money, shortAddress } from "@/lib/format";
import { useVault } from "@/lib/store";

export default function CuentaPage() {
  return (
    <Suspense>
      <CuentaInner />
    </Suspense>
  );
}

function CuentaInner() {
  const t = useAppDict();
  const c = t.cuenta;
  const lang = useLang();
  const path = usePathname() || "/app/cuenta";
  const search = useSearchParams();
  const langHrefs = { es: switchHref("es", path, search.toString()), en: switchHref("en", path, search.toString()) } as const;
  const { ready } = useNeedVault();
  const { vault, wallet, client, refresh } = useVault();
  const router = useRouter();
  const toast = useToast();
  const install = useInstall();
  const [sheet, setSheet] = useState<null | "salir" | "borrar" | "ios">(null);
  const [busy, setBusy] = useState<null | "sol" | "usdc" | "salir">(null);
  const [error, setError] = useState<unknown>(null);

  if (!ready || !vault || !wallet) {
    return (
      <>
        <TopBar width="narrow" title={c.titulo} />
        <main id="contenido" className="ma-content ma-content--narrow">
          <div className="ma-stack" aria-busy="true">
            <Skeleton h={96} r={24} />
            <Skeleton h={180} r={24} />
          </div>
        </main>
      </>
    );
  }

  const isPractice = wallet.tipo === "practica";
  const isMock = client?.mode === "mock";
  const tg = telegramLink(vault.direccion);

  const fund = async (usdc: boolean) => {
    if (!client) return;
    setBusy(usdc ? "usdc" : "sol");
    setError(null);
    try {
      const r = await client.fund({ usdc });
      await refresh();
      if (usdc && r.usdc === "apagado") toast({ msg: c.grifoOff });
      else if (usdc && r.usdc === "ok") toast({ msg: c.llegaronUsdc });
      else if (!usdc) toast({ msg: r.sol === "ya_tenia" ? c.yaSol : c.llegoSol });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const salir = async (olvidar: boolean) => {
    if (!client) return;
    setBusy("salir");
    await client.reset({ olvidarPractica: olvidar });
    await refresh();
    router.replace("/app");
  };

  return (
    <>
      <TopBar width="narrow" title={c.titulo} />
      <main id="contenido" className="ma-content ma-content--narrow" tabIndex={-1}>
        <div className="ma-stack ma-stack--lg">
          <section className="ma-card ma-row" aria-label={c.perfil}>
            <Avatar name={vault.duena.nombre} size="lg" />
            <div className="ma-item__body">
              <p className="ma-h2">{vault.duena.nombre || c.tuBaul}</p>
              <p className="ma-item__sub">
                {wallet.nombre} · {shortAddress(wallet.direccion)}
              </p>
            </div>
            <CopyButton value={wallet.direccion} label="Copiar" />
          </section>

          <section className="ma-card ma-stack" aria-labelledby="fondos-t" id="modo-practica">
            <div className="ma-row ma-row--between">
              <h2 id="fondos-t" className="ma-h2">
                {c.modoT}
              </h2>
              <span className="ma-pill ma-pill--practica">{c.plataPrueba}</span>
            </div>
            <p className="ma-small ma-muted">{isMock ? c.mock : c.devnet}</p>
            {!isMock && (
              <dl className="ma-receipt__rows" style={{ padding: 0 }}>
                <div>
                  <dt>{c.sol}</dt>
                  <dd>{wallet.saldoSol === null ? "—" : wallet.saldoSol.toFixed(3)}</dd>
                </div>
                <div>
                  <dt>{c.usdc}</dt>
                  <dd>{wallet.saldoUsdc === null ? "—" : money(wallet.saldoUsdc)}</dd>
                </div>
              </dl>
            )}
            <div className="ma-row" style={{ flexWrap: "wrap" }}>
              {!isMock && (
                <Button variant="outline" size="sm" busy={busy === "sol"} busyLabel={t.comun.pidiendo} onClick={() => void fund(false)}>
                  {c.pedirSol}
                </Button>
              )}
              <Button variant="outline" size="sm" busy={busy === "usdc"} busyLabel={t.comun.pidiendo} onClick={() => void fund(true)}>
                {c.pedirUsdc}
              </Button>
            </div>
            <ErrorNote
              error={error}
              extra={
                <a className="ma-link" href="https://faucet.solana.com" target="_blank" rel="noreferrer">
                  faucet.solana.com
                </a>
              }
            />
            {!isMock && (
              <a className="ma-link ma-small" href={explorerAddress(vault.direccion)} target="_blank" rel="noreferrer" style={{ justifySelf: "start" }}>
                {c.verificador} <External width={14} height={14} />
              </a>
            )}
          </section>

          <section className="ma-card" aria-labelledby="ajustes-t">
            <h2 id="ajustes-t" className="ma-sr">
              {c.ajustes}
            </h2>
            <ul className="ma-list">
              <li>
                {tg ? (
                  <a className="ma-item" href={tg} target="_blank" rel="noreferrer">
                    <span className="ma-item__icon">
                      <Telegram />
                    </span>
                    <span className="ma-item__body">
                      <span className="ma-item__title" style={{ display: "block" }}>
                        {c.telegramT}
                      </span>
                      <span className="ma-item__sub" style={{ display: "block" }}>
                        {c.telegramSub}
                      </span>
                    </span>
                    <External className="ma-item__chev" />
                  </a>
                ) : (
                  <div className="ma-item" style={{ cursor: "default" }}>
                    <span className="ma-item__icon">
                      <Telegram />
                    </span>
                    <span className="ma-item__body">
                      <span className="ma-item__title" style={{ display: "block" }}>
                        {c.avisosT}
                      </span>
                      <span className="ma-item__sub" style={{ display: "block" }}>
                        {c.avisosSub}
                      </span>
                    </span>
                  </div>
                )}
              </li>
              {!install.installed && (
                <li>
                  <button
                    type="button"
                    className="ma-item"
                    onClick={() => (install.canPrompt ? void install.prompt() : setSheet("ios"))}
                  >
                    <span className="ma-item__icon">
                      <Download />
                    </span>
                    <span className="ma-item__body">
                      <span className="ma-item__title" style={{ display: "block" }}>
                        {c.instalarT}
                      </span>
                      <span className="ma-item__sub" style={{ display: "block" }}>
                        {c.instalarSub}
                      </span>
                    </span>
                    <Chevron className="ma-item__chev" />
                  </button>
                </li>
              )}
              <li>
                <Link className="ma-item" href="/app/soles">
                  <span className="ma-item__icon">
                    <Soles />
                  </span>
                  <span className="ma-item__body">
                    <span className="ma-item__title" style={{ display: "block" }}>
                      {c.solesT}
                    </span>
                    <span className="ma-item__sub" style={{ display: "block" }}>
                      {c.solesSub}
                    </span>
                  </span>
                  <Chevron className="ma-item__chev" />
                </Link>
              </li>
              <li>
                <Link className="ma-item" href="/app/ayuda">
                  <span className="ma-item__icon">
                    <Help />
                  </span>
                  <span className="ma-item__body">
                    <span className="ma-item__title" style={{ display: "block" }}>
                      {c.ayudaT}
                    </span>
                    <span className="ma-item__sub" style={{ display: "block" }}>
                      {c.ayudaSub}
                    </span>
                  </span>
                  <Chevron className="ma-item__chev" />
                </Link>
              </li>
              <li>
                <button type="button" className="ma-item" onClick={() => setSheet("salir")}>
                  <span className="ma-item__icon">
                    <Logout />
                  </span>
                  <span className="ma-item__body">
                    <span className="ma-item__title" style={{ display: "block" }}>
                      {c.salirT}
                    </span>
                    <span className="ma-item__sub" style={{ display: "block" }}>
                      {c.salirSub}
                    </span>
                  </span>
                </button>
              </li>
            </ul>
            <div className="ma-row ma-row--between" style={{ padding: "12px 4px 4px" }}>
              <div>
                <p className="ma-h3">{t.idioma.titulo}</p>
                <p className="ma-small ma-muted">{t.idioma.sub}</p>
              </div>
              <LangLinks lang={lang} hrefs={langHrefs} label={t.idioma.grupo} tone="tinta" />
            </div>
          </section>
          {isPractice && (
            <button type="button" className="ma-link ma-small" style={{ justifySelf: "center", color: "var(--ma-err)" }} onClick={() => setSheet("borrar")}>
              {c.borrar}
            </button>
          )}
        </div>
      </main>

      <Sheet open={sheet === "salir"} onClose={() => setSheet(null)} title={c.salirPregunta}>
        <p className="ma-lead">
          {c.salirTxt} {isPractice ? c.salirPractica : c.salirExterna}
        </p>
        <Button size="lg" block busy={busy === "salir"} onClick={() => void salir(false)}>
          {c.salirT}
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)}>
          {c.quedarme}
        </Button>
      </Sheet>

      <Sheet open={sheet === "borrar"} onClose={() => setSheet(null)} title={c.borrarPregunta}>
        <Note tone="ojo" title={c.noDeshacer}>
          {c.borrarTxt}
        </Note>
        <Button size="lg" variant="tinta" block busy={busy === "salir"} onClick={() => void salir(true)}>
          {c.borrarBtn}
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)}>
          {t.comun.cancelar}
        </Button>
      </Sheet>

      <Sheet open={sheet === "ios"} onClose={() => setSheet(null)} title={c.instalarAwanta}>
        {install.isIOS ? (
          <ol className="ma-stack ma-stack--sm" style={{ listStyle: "decimal", paddingLeft: 20 }}>
            <li>{c.ios1}</li>
            <li>{c.ios2}</li>
            <li>{c.ios3}</li>
          </ol>
        ) : (
          <p className="ma-lead">{c.android}</p>
        )}
        <Button block onClick={() => setSheet(null)}>
          {t.comun.entendido}
        </Button>
      </Sheet>
    </>
  );
}
