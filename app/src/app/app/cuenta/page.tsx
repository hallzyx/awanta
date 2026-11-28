"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
        <TopBar width="narrow" title="Cuenta" />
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
      if (usdc && r.usdc === "apagado") toast({ msg: "El grifo de USDC de prueba no está activo aquí. Pídelo al equipo." });
      else if (usdc && r.usdc === "ok") toast({ msg: "Llegaron $100 de USDC de prueba." });
      else if (!usdc) toast({ msg: r.sol === "ya_tenia" ? "Ya tienes SOL de prueba suficiente." : "Llegó SOL de prueba." });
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
      <TopBar width="narrow" title="Cuenta" />
      <main id="contenido" className="ma-content ma-content--narrow" tabIndex={-1}>
        <div className="ma-stack ma-stack--lg">
          <section className="ma-card ma-row" aria-label="Tu perfil">
            <Avatar name={vault.duena.nombre} size="lg" />
            <div className="ma-item__body">
              <p className="ma-h2">{vault.duena.nombre || "Tu baúl"}</p>
              <p className="ma-item__sub">
                {wallet.nombre} · {shortAddress(wallet.direccion)}
              </p>
            </div>
            <CopyButton value={wallet.direccion} label="Copiar" />
          </section>

          <section className="ma-card ma-stack" aria-labelledby="fondos-t" id="modo-practica">
            <div className="ma-row ma-row--between">
              <h2 id="fondos-t" className="ma-h2">
                Modo práctica
              </h2>
              <span className="ma-pill ma-pill--practica">Plata de prueba</span>
            </div>
            <p className="ma-small ma-muted">
              {isMock
                ? "Estás en el simulador: nada sale de este navegador."
                : "Todo corre en devnet, la red de prueba de Solana. Nada de esto es dinero real. Es un prototipo sin auditoría: no lo uses con plata real."}
            </p>
            {!isMock && (
              <dl className="ma-receipt__rows" style={{ padding: 0 }}>
                <div>
                  <dt>SOL de prueba (para el costo)</dt>
                  <dd>{wallet.saldoSol === null ? "—" : wallet.saldoSol.toFixed(3)}</dd>
                </div>
                <div>
                  <dt>USDC de prueba en tu billetera</dt>
                  <dd>{wallet.saldoUsdc === null ? "—" : money(wallet.saldoUsdc)}</dd>
                </div>
              </dl>
            )}
            <div className="ma-row" style={{ flexWrap: "wrap" }}>
              {!isMock && (
                <Button variant="outline" size="sm" busy={busy === "sol"} busyLabel="Pidiendo…" onClick={() => void fund(false)}>
                  Pedir SOL de prueba
                </Button>
              )}
              <Button variant="outline" size="sm" busy={busy === "usdc"} busyLabel="Pidiendo…" onClick={() => void fund(true)}>
                Pedir USDC de prueba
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
                Ver tu baúl en el verificador público <External width={14} height={14} />
              </a>
            )}
          </section>

          <section className="ma-card" aria-labelledby="ajustes-t">
            <h2 id="ajustes-t" className="ma-sr">
              Ajustes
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
                        Avisos en Telegram
                      </span>
                      <span className="ma-item__sub" style={{ display: "block" }}>
                        Te escribimos cuando alguien pida un retiro grande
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
                        Avisos
                      </span>
                      <span className="ma-item__sub" style={{ display: "block" }}>
                        En esta versión, los avisos aparecen en tu baúl. Telegram aún no está activo.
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
                        Instalar como app
                      </span>
                      <span className="ma-item__sub" style={{ display: "block" }}>
                        Ábrela desde tu pantalla de inicio, a pantalla completa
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
                      Llevar a soles
                    </span>
                    <span className="ma-item__sub" style={{ display: "block" }}>
                      Vista previa: cómo sería el camino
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
                      Ayuda
                    </span>
                    <span className="ma-item__sub" style={{ display: "block" }}>
                      Cómo funciona, en palabras simples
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
                      Salir
                    </span>
                    <span className="ma-item__sub" style={{ display: "block" }}>
                      Tu baúl sigue igual; vuelves a entrar con la misma billetera
                    </span>
                  </span>
                </button>
              </li>
            </ul>
          </section>
          {isPractice && (
            <button type="button" className="ma-link ma-small" style={{ justifySelf: "center", color: "var(--ma-err)" }} onClick={() => setSheet("borrar")}>
              Borrar la billetera de práctica de este navegador
            </button>
          )}
        </div>
      </main>

      <Sheet open={sheet === "salir"} onClose={() => setSheet(null)} title="¿Salir de Awanta?">
        <p className="ma-lead">
          Tu baúl y tu plata siguen igual. {isPractice ? "La billetera de práctica queda guardada en este navegador para que vuelvas a entrar." : "Para volver, conecta la misma billetera."}
        </p>
        <Button size="lg" block busy={busy === "salir"} onClick={() => void salir(false)}>
          Salir
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)}>
          Quedarme
        </Button>
      </Sheet>

      <Sheet open={sheet === "borrar"} onClose={() => setSheet(null)} title="¿Borrar la billetera de práctica?">
        <Note tone="ojo" title="No se puede deshacer.">
          Se borra la llave de este navegador. No podrás volver a entrar a este baúl de práctica ni a su plata de prueba.
        </Note>
        <Button size="lg" variant="tinta" block busy={busy === "salir"} onClick={() => void salir(true)}>
          Borrar y empezar de cero
        </Button>
        <Button variant="ghost" block onClick={() => setSheet(null)}>
          Cancelar
        </Button>
      </Sheet>

      <Sheet open={sheet === "ios"} onClose={() => setSheet(null)} title="Instalar Awanta">
        {install.isIOS ? (
          <ol className="ma-stack ma-stack--sm" style={{ listStyle: "decimal", paddingLeft: 20 }}>
            <li>Abre esta página en Safari.</li>
            <li>Toca el botón Compartir (el cuadrado con la flecha hacia arriba).</li>
            <li>Elige «Agregar a inicio» y confirma.</li>
          </ol>
        ) : (
          <p className="ma-lead">
            En Chrome o Edge, abre el menú del navegador y elige «Instalar app» o «Agregar a la pantalla de inicio».
          </p>
        )}
        <Button block onClick={() => setSheet(null)}>
          Entendido
        </Button>
      </Sheet>
    </>
  );
}
