"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { HoldButton } from "@/components/app/hold";
import { ArrowDown, ArrowUp, Clock, Download, PalmIcon } from "@/components/app/icons";
import { useInstall } from "@/components/app/install";
import { MovementList, MovementSkeleton } from "@/components/app/movements";
import { KnobRow } from "@/components/app/rules";
import { useNeedVault } from "@/components/app/shell";
import { useToast } from "@/components/app/toast";
import { Avatar, Button, EmptyState, ErrorNote, Money, Note, PracticePill, Skeleton } from "@/components/app/ui";
import { useCountdown, useWaitDone, WaitSummary } from "@/components/app/wait";
import { app } from "@/copy/app";
import { money } from "@/lib/format";
import { useNow, useVault } from "@/lib/store";
import { disponibleHoy, explainError, pendingChanges, riesgoHoy } from "@/lib/vault";
import type { ConfigChange, PendingWithdrawal } from "@/lib/types";

export default function InicioPage() {
  const { ready, readError } = useNeedVault();
  const { vault, client, activity, activityError, refreshActivity, refresh, wallet } = useVault();
  const now = useNow(5000);

  useEffect(() => {
    if (ready) void refreshActivity();
  }, [ready, refreshActivity]);

  if (!ready || !vault) {
    return (
      <>
        <HomeTop />
        <main id="contenido" className="ma-content" aria-busy="true">
          {readError ? <ErrorNote error={readError} onRetry={() => void refresh()} /> : <HomeSkeleton />}
        </main>
      </>
    );
  }

  const esperando = vault.retiros
    .filter((r) => r.estado === "esperando")
    .sort((a, b) => Number(Boolean(b.simulado)) - Number(Boolean(a.simulado)) || a.saleEl.localeCompare(b.saleEl));
  const cambios = pendingChanges(vault);
  const disp = now === null ? 0 : disponibleHoy(vault, now);
  const riesgo = now === null ? 0 : riesgoHoy(vault, now);
  const vacio = vault.saldo === 0 && esperando.length === 0;
  const featured = esperando[0];
  const esDuena = vault.rol === "duena";

  return (
    <>
      <HomeTop name={vault.duena.nombre} />
      <main id="contenido" className="ma-content" tabIndex={-1}>
        <h1 className="ma-sr">Tu baúl</h1>
        <div className="ma-grid ma-grid--home">
          <div className="ma-stack ma-stack--lg">
            <section className="ma-stack" aria-label="Saldo">
              <div className="ma-balance">
                <p className="ma-balance__label">En tu baúl</p>
                <Money value={vault.saldo} />
                {wallet?.tipo !== "simulador" && <p className="ma-balance__sub">USDC de prueba · devnet</p>}
              </div>
              <KnobRow presetId={vault.presetId} disponible={disp} />
              <nav className="ma-actions" aria-label={app.nav.acciones}>
                <Link href="/app/guardar" className="ma-action">
                  <span className="ic">
                    <ArrowDown />
                  </span>
                  {app.acciones.guardar.t}
                </Link>
                <Link href="/app/sacar" className="ma-action">
                  <span className="ic">
                    <ArrowUp />
                  </span>
                  {app.acciones.sacar.t}
                </Link>
                <Link href="/app/salvar" className="ma-action ma-action--salvo">
                  <span className="ic">
                    <PalmIcon />
                  </span>
                  {app.acciones.salvo.t}
                </Link>
              </nav>
            </section>

            {featured && <FeaturedWait r={featured} />}
            {esperando.length > 1 && (
              <Link href="/app/movimientos?ver=esperando" className="ma-btn ma-btn--outline ma-btn--block">
                {esperando.length - 1 === 1 ? "1 retiro más esperando" : `${esperando.length - 1} retiros más esperando`}
              </Link>
            )}
            {cambios.map((c) => (
              <PendingChangeCard key={c.id} c={c} />
            ))}

            {vacio && (
              <div className="ma-card">
                <EmptyState
                  title="Tu baúl está listo"
                  action={
                    <Link href="/app/guardar" className="ma-btn ma-btn--primary">
                      Guardar tu primera plata
                    </Link>
                  }
                >
                  Guarda plata de prueba y mira cómo lo chico sale al toque y lo grande espera.
                </EmptyState>
              </div>
            )}
          </div>

          <div className="ma-stack ma-stack--lg">
            {!vacio && (
              <Note tone="ojo" title={`Hoy arriesgas como máximo ${money(riesgo)}.`}>
                {app.ojoAlToque}
              </Note>
            )}
            <section className="ma-card" aria-labelledby="recientes-t">
              <div className="ma-row ma-row--between">
                <h2 id="recientes-t" className="ma-h2">
                  Movimientos
                </h2>
                <Link href="/app/movimientos" className="ma-btn ma-btn--ghost ma-btn--sm">
                  Ver todos
                </Link>
              </div>
              {activityError && !activity ? (
                <ErrorNote error={activityError} onRetry={() => void refreshActivity()} />
              ) : activity === null ? (
                <MovementSkeleton rows={3} />
              ) : activity.length === 0 ? (
                <p className="ma-muted ma-small" style={{ paddingTop: 12 }}>
                  Aquí aparecerá cada movimiento, con su recibo.
                </p>
              ) : (
                <MovementList items={activity} limit={4} grouped={false} />
              )}
            </section>
            {esDuena && vault.saldo > 0 && client && (wallet?.tipo === "practica" || wallet?.tipo === "simulador") && esperando.length === 0 && (
              <PracticeIntruder />
            )}
            <InstallCard />
          </div>
        </div>
      </main>
    </>
  );
}

function HomeTop({ name }: { name?: string }) {
  return (
    <header className="ma-top ma-top--home">
      <span className="ma-only-mobile">
        <PracticePill long />
      </span>
      <p className="ma-only-desk ma-top__title">{name ? `Hola, ${name}` : "Tu baúl"}</p>
      <Link href="/app/cuenta" aria-label="Tu cuenta" className="ma-only-mobile" style={{ borderRadius: "50%" }}>
        <Avatar name={name} />
      </Link>
    </header>
  );
}

function HomeSkeleton() {
  return (
    <div className="ma-grid ma-grid--home">
      <div className="ma-stack ma-stack--lg">
        <div className="ma-stack ma-stack--sm">
          <Skeleton w={90} h={16} />
          <Skeleton w={240} h={64} />
          <Skeleton w={260} h={44} />
        </div>
        <div className="ma-actions">
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ display: "grid", justifyItems: "center", gap: 8 }}>
              <Skeleton w={60} h={60} r={30} />
              <Skeleton w={56} h={12} />
            </div>
          ))}
        </div>
        <Skeleton h={180} r={24} />
      </div>
      <div className="ma-card">
        <MovementSkeleton rows={3} />
      </div>
    </div>
  );
}

/** Retiro esperando destacado: cuenta regresiva con cuerda y el gesto de frenar. */
function FeaturedWait({ r }: { r: PendingWithdrawal }) {
  const { client, vault } = useVault();
  const router = useRouter();
  const [error, setError] = useState<unknown>(null);
  const [sending, setSending] = useState(false);
  const listo = useWaitDone(r.saleEl);
  const puedeFrenar = vault?.rol !== "visita";

  const frenar = async () => {
    if (!client) return;
    setError(null);
    try {
      const m = await client.cancelWithdrawal(r.id, vault?.direccion);
      router.push(`/app/recibo/${encodeURIComponent(m.id)}`);
    } catch (e) {
      setError(e);
      throw e;
    }
  };
  const enviar = async () => {
    if (!client) return;
    setSending(true);
    setError(null);
    try {
      const m = await client.executeWithdrawal(r.id, vault?.direccion);
      router.push(`/app/recibo/${encodeURIComponent(m.id)}`);
    } catch (e) {
      setError(e);
      setSending(false);
    }
  };

  return (
    <WaitSummary r={r} presetId={vault?.presetId}>
      {listo ? (
        <div className="ma-stack ma-stack--sm">
          <Button variant="light" block onClick={enviar} busy={sending} busyLabel="Enviando…">
            Enviar ahora
          </Button>
          {puedeFrenar && <p className="ma-small" style={{ color: "var(--m-txt-on-azul)" }}>Si no lo reconoces, todavía puedes frenarlo mientras no se envíe.</p>}
          {puedeFrenar && <HoldButton onDone={frenar} />}
        </div>
      ) : (
        puedeFrenar && <HoldButton onDone={frenar} hint={r.simulado ? "No fui yo" : undefined} />
      )}
      <div className="ma-row ma-row--between">
        <Link href={`/app/retiro?id=${encodeURIComponent(r.id)}`} className="ma-link ma-small" style={{ color: "#fff", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
          Ver detalle
        </Link>
      </div>
      {error ? (
        <div className="ma-note ma-note--on-azul" role="alert">
          <span>
            <ErrorText error={error} />
          </span>
        </div>
      ) : null}
    </WaitSummary>
  );
}

function ErrorText({ error }: { error: unknown }) {
  // Versión en una línea para fondos azules.
  const e = explainError(error);
  return (
    <>
      <b>{e.titulo}</b> {e.detalle}
    </>
  );
}

function PendingChangeCard({ c }: { c: ConfigChange }) {
  const cd = useCountdown(c.pedidoEl, c.aplicaEl);
  return (
    <Link href="/app/reglas" className="ma-card ma-row" style={{ textDecoration: "none" }}>
      <span className="ma-item__icon">
        <Clock />
      </span>
      <span className="ma-item__body">
        <span className="ma-item__title" style={{ display: "block" }}>
          Cambio de reglas esperando
        </span>
        <span className="ma-item__sub" style={{ display: "block" }}>
          {cd.vencido ? "Ya puedes aplicarlo" : `Se puede aplicar en ${cd.restante?.short ?? "…"}`} · si no fuiste tú, cancélalo
        </span>
      </span>
    </Link>
  );
}

/** Modo práctica: ensayar el freno con un retiro pedido «por otra persona». */
function PracticeIntruder() {
  const { client } = useVault();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <section className="ma-card ma-card--flat ma-stack ma-stack--sm" aria-labelledby="ensayo-t">
      <h2 id="ensayo-t" className="ma-h3">
        Practica el freno
      </h2>
      <p className="ma-small ma-muted">Simula que alguien entró a tu cuenta y pidió un retiro grande. Luego frénalo con la palma.</p>
      <Button
        variant="tinta"
        size="sm"
        busy={busy}
        busyLabel="Pidiendo…"
        onClick={async () => {
          if (!client) return;
          setBusy(true);
          setError(null);
          try {
            await client.simulateIntruder();
            toast({ msg: "Alguien pidió un retiro. Mira arriba y frénalo con la palma antes de que el reloj llegue a cero." });
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
        style={{ justifySelf: "start" }}
      >
        Simular un retiro que no pediste
      </Button>
      <ErrorNote error={error} />
    </section>
  );
}

const noop = () => () => {};
const DISMISS = "awanta:instalar:oculto";

function InstallCard() {
  const { canPrompt, isIOS, installed, prompt } = useInstall();
  const hidden = useSyncExternalStore(
    noop,
    () => {
      try {
        return window.localStorage.getItem(DISMISS) === "1";
      } catch {
        return false;
      }
    },
    () => true,
  );
  const [closed, setClosed] = useState(false);
  if (installed || hidden || closed || (!canPrompt && !isIOS)) return null;
  const close = () => {
    try {
      window.localStorage.setItem(DISMISS, "1");
    } catch {}
    setClosed(true);
  };
  return (
    <section className="ma-card ma-row" aria-label="Instalar Awanta">
      <span className="ma-item__icon">
        <Download />
      </span>
      <span className="ma-item__body ma-small">
        {isIOS && !canPrompt ? (
          <>
            <b>Tenla como app:</b> toca Compartir y luego «Agregar a inicio».
          </>
        ) : (
          <>
            <b>Tenla como app</b> en tu pantalla de inicio.
          </>
        )}
      </span>
      {canPrompt && (
        <Button size="sm" onClick={() => void prompt()}>
          Instalar
        </Button>
      )}
      <button type="button" className="ma-btn ma-btn--ghost ma-btn--sm" onClick={close}>
        Ahora no
      </button>
    </section>
  );
}
