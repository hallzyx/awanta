"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/landing/wordmark";
import { ConnectOptions } from "@/components/app/connect";
import { PalmIcon, PalmLoader, Wallet } from "@/components/app/icons";
import { Sheet } from "@/components/app/sheet";
import { Button, ErrorNote, PracticePill } from "@/components/app/ui";
import { useAppDict } from "@/i18n/client";
import { useVault } from "@/lib/store";
import { useHasDraft } from "./crear/draft";

function Welcome() {
  const t = useAppDict();
  const b = t.bienvenida;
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
          <PracticePill />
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
        <p className="ma-muted ma-small">{b.prototipo}</p>
        {draft && (
          <div className="ma-note">
            <PalmIcon width={20} height={22} />
            <div>
              <b>{b.borradorT}</b> {b.borrador}
            </div>
          </div>
        )}
        <Button size="lg" block onClick={probar} busy={busy} busyLabel={b.preparando}>
          {b.probar}
        </Button>
        <Button size="lg" variant="outline" block onClick={() => setConnectOpen(true)}>
          <Wallet />
          {b.conectar}
        </Button>
        <ErrorNote error={error} onRetry={probar} />
        <p className="ma-small ma-muted">
          {b.probarNota}{" "}
          <Link className="ma-link" href="/app/ayuda">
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
        {client?.mode === "mock" && (
          <a className="ma-link ma-small" href="/app/inicio?demo=1">
            {b.ejemplo}
          </a>
        )}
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
