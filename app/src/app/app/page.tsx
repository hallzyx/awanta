"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/landing/wordmark";
import { ConnectOptions } from "@/components/app/connect";
import { PalmIcon, PalmLoader, Wallet } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { Button, ErrorNote, PracticePill } from "@/components/app/ui";
import { useVault } from "@/lib/store";
import { useHasDraft } from "./crear/draft";

function Welcome() {
  const { client, loading, wallet, vault, refresh } = useVault();
  const router = useRouter();
  const params = useSearchParams();
  const [connectOpen, setConnectOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const auto = useRef(false);
  const draft = useHasDraft();

  // Con sesión: al baúl, o a terminar de crearlo.
  useEffect(() => {
    if (loading) return;
    if (wallet && vault) router.replace("/app/inicio");
    else if (wallet && !vault) router.replace("/app/crear");
  }, [loading, wallet, vault, router]);

  const probar = async () => {
    if (!client) return;
    setBusy(true);
    setError(null);
    try {
      await client.connect("practica");
      await refresh();
      router.push("/app/crear");
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!loading && !wallet && params.get("probar") === "1" && !auto.current) {
      auto.current = true;
      void probar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, wallet, params]);

  if (loading || wallet) {
    return (
      <main id="contenido" className="ma-welcome" style={{ placeItems: "center" }} aria-busy="true">
        <span style={{ color: "#fff" }}>
          <PalmLoader size={56} label="Abriendo tu baúl" />
        </span>
      </main>
    );
  }

  return (
    <main id="contenido" className="ma-welcome" tabIndex={-1}>
      <section className="ma-welcome__hero on-dark">
        <div className="ma-row ma-row--between">
          <Link href="/" aria-label="Awanta, ir a la página principal" style={{ color: "#fff" }}>
            <Wordmark className="ma-wm" title="" />
          </Link>
          <PracticePill />
        </div>
        <PalmIcon className="ma-welcome__palm" />
        <div className="ma-stack" style={{ position: "relative" }}>
          <h1 className="ma-welcome__title">
            Tu plata sabe decir <em>«espérate».</em>
          </h1>
          <p className="ma-welcome__lead">Lo pequeño sale al toque. Lo grande espera unas horas, y en ese rato tú decides si sale.</p>
        </div>
      </section>
      <section className="ma-welcome__panel" aria-labelledby="entrar-t">
        <h2 id="entrar-t" className="ma-h2">
          Empieza en 3 minutos
        </h2>
        <p className="ma-muted ma-small">Es un prototipo en devnet: todo es plata de prueba.</p>
        {draft && (
          <div className="ma-note">
            <PalmIcon width={20} height={22} />
            <div>
              <b>Dejaste tu baúl a medias.</b> Entra con la misma billetera y sigues donde te quedaste.
            </div>
          </div>
        )}
        <Button size="lg" block onClick={probar} busy={busy} busyLabel="Preparando tu billetera de práctica…">
          Probar sin plata real
        </Button>
        <Button size="lg" variant="outline" block onClick={() => setConnectOpen(true)}>
          <Wallet />
          Conectar mi billetera
        </Button>
        <ErrorNote error={error} onRetry={probar} />
        <p className="ma-small ma-muted">
          «Probar sin plata real» crea una billetera temporal en este navegador. No necesitas instalar nada.{" "}
          <Link className="ma-link" href="/app/ayuda">
            ¿Cómo funciona?
          </Link>
        </p>
        <ul className="ma-welcome__points" aria-label="Cómo funciona">
          <li>
            <span className="ma-mov__knot" data-t="guardado" aria-hidden="true">
              <i />
            </span>
            <span>
              <b>Lo chico sale al toque</b>, hasta tu límite del día.
            </span>
          </li>
          <li>
            <span className="ma-mov__knot" data-t="pedido" aria-hidden="true">
              <i />
            </span>
            <span>
              <b>Lo grande espera</b> unas horas. Si no fuiste tú, mantienes la palma y lo frenas.
            </span>
          </li>
          <li>
            <span className="ma-mov__knot" data-t="frenado" aria-hidden="true">
              <i />
            </span>
            <span>
              <b>Poner a salvo</b> manda todo a tu cuenta de rescate, que nadie cambia de golpe.
            </span>
          </li>
        </ul>
        {client?.mode === "mock" && (
          <a className="ma-link ma-small" href="/app/inicio?demo=1">
            Ver un baúl de ejemplo (simulador)
          </a>
        )}
      </section>
      <Sheet open={connectOpen} onClose={() => setConnectOpen(false)} title="Conecta tu billetera">
        <ConnectOptions
          only="externa"
          onConnected={() => {
            setConnectOpen(false);
          }}
        />
        <p className="ma-small ma-muted">
          Awanta nunca puede mover tu plata por su cuenta: cada movimiento lo confirmas tú en tu billetera.
        </p>
      </Sheet>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Welcome />
    </Suspense>
  );
}
