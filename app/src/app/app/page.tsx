// Door of the app (/app). Connects an external wallet, then sends the person to /app/home
// if this wallet already has a vault, or to /app/create if it does not.

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/landing/wordmark";
import { ConnectOptions } from "@/components/app/connect";
import { PalmIcon, PalmLoader, Wallet } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { Button, ErrorNote } from "@/components/app/ui";
import { useAppDict } from "@/i18n/client";
import { useVault } from "@/lib/store";
import { useHasDraft } from "./create/draft";

function Welcome() {
  const t = useAppDict();
  const b = t.bienvenida;
  const { client, loading, wallet, vault, refresh } = useVault();
  const router = useRouter();
  const params = useSearchParams();
  const [connectOpen, setConnectOpen] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const auto = useRef(false);
  const draft = useHasDraft();

  // Already signed in: home if this wallet has a vault, otherwise finish creating one.
  useEffect(() => {
    if (loading) return;
    if (wallet && vault) router.replace("/app/home");
    else if (wallet && !vault) router.replace("/app/create");
  }, [loading, wallet, vault, router]);

  const probar = async () => {
    if (!client) return;
    setError(null);
    try {
      await client.connect("practica");
      await refresh();
      router.push("/app/create");
    } catch (e) {
      setError(e);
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
          <PalmLoader size={56} label={b.abriendo} />
        </span>
      </main>
    );
  }

  return (
    <main id="contenido" className="ma-welcome" tabIndex={-1}>
      <section className="ma-welcome__hero on-dark">
        <div className="ma-row ma-row--between">
          <Link href="/" aria-label={t.comun.marcaInicio} style={{ color: "#fff" }}>
            <Wordmark className="ma-wm" title="" />
          </Link>
        </div>
        <PalmIcon className="ma-welcome__palm" />
        <div className="ma-stack" style={{ position: "relative" }}>
          <h1 className="ma-welcome__title">
            {b.titulo} <em>{b.acento}</em>
          </h1>
          <p className="ma-welcome__lead">{b.bajada}</p>
        </div>
      </section>
      <section className="ma-welcome__panel" aria-labelledby="entrar-t">
        <h2 id="entrar-t" className="ma-h2">
          {b.empieza}
        </h2>
        {draft && (
          <div className="ma-note">
            <PalmIcon width={20} height={22} />
            <div>
              <b>{b.borradorT}</b> {b.borrador}
            </div>
          </div>
        )}
        <Button size="lg" block onClick={() => setConnectOpen(true)}>
          <Wallet />
          {b.conectar}
        </Button>
        <ErrorNote error={error} onRetry={probar} />
        <p className="ma-small ma-muted">
          <Link className="ma-link" href="/app/help">
            {b.comoFunciona}
          </Link>
        </p>
        <ul className="ma-welcome__points" aria-label={b.puntosLabel}>
          <li>
            <span className="ma-mov__knot" data-t="guardado" aria-hidden="true">
              <i />
            </span>
            <span>
              <b>{b.punto1b}</b>
              {b.punto1}
            </span>
          </li>
          <li>
            <span className="ma-mov__knot" data-t="pedido" aria-hidden="true">
              <i />
            </span>
            <span>
              <b>{b.punto2b}</b>
              {b.punto2}
            </span>
          </li>
          <li>
            <span className="ma-mov__knot" data-t="frenado" aria-hidden="true">
              <i />
            </span>
            <span>
              <b>{b.punto3b}</b>
              {b.punto3}
            </span>
          </li>
        </ul>
      </section>
      <Sheet open={connectOpen} onClose={() => setConnectOpen(false)} title={b.conectaT}>
        <ConnectOptions
          only="externa"
          onConnected={() => {
            setConnectOpen(false);
          }}
        />
        <p className="ma-small ma-muted">
          {b.conectaNota}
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
