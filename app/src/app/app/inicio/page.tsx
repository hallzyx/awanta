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
import { useAppDict } from "@/i18n/client";
import { money } from "@/lib/format";
import { useNow, useVault } from "@/lib/store";
import { disponibleHoy, pendingChanges, riesgoHoy, vaultErrorCode } from "@/lib/vault";
import type { ConfigChange, PendingWithdrawal } from "@/lib/types";

export default function InicioPage() {
  const t = useAppDict();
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
        <h1 className="ma-sr">{t.inicio.sr}</h1>
        <div className="ma-grid ma-grid--home">
          <div className="ma-stack ma-stack--lg">
            <section className="ma-stack" aria-label={t.inicio.saldo}>
              <div className="ma-balance">
                <p className="ma-balance__label">{t.inicio.enBaul}</p>
                <Money value={vault.saldo} />
                {wallet?.tipo !== "simulador" && <p className="ma-balance__sub">{t.inicio.usdcPrueba}</p>}
              </div>
              <KnobRow presetId={vault.presetId} disponible={disp} />
              <nav className="ma-actions" aria-label={t.nav.acciones}>
                <Link href="/app/guardar" className="ma-action">
                  <span className="ic">
                    <ArrowDown />
                  </span>
                  {t.acciones.guardar.t}
                </Link>
                <Link href="/app/sacar" className="ma-action">
                  <span className="ic">
                    <ArrowUp />
                  </span>
                  {t.acciones.sacar.t}
                </Link>
                <Link href="/app/salvar" className="ma-action ma-action--salvo">
                  <span className="ic">
                    <PalmIcon />
                  </span>
                  {t.acciones.salvo.t}
                </Link>
              </nav>
            </section>

            {featured && <FeaturedWait r={featured} />}
            {esperando.length > 1 && (
              <Link href="/app/movimientos?ver=esperando" className="ma-btn ma-btn--outline ma-btn--block">
                {esperando.length - 1 === 1 ? t.inicio.masUno : t.inicio.masN(esperando.length - 1)}
              </Link>
            )}
            {cambios.map((c) => (
              <PendingChangeCard key={c.id} c={c} />
            ))}

            {vacio && (
              <div className="ma-card">
                <EmptyState
                  title={t.inicio.listo}
                  action={
                    <Link href="/app/guardar" className="ma-btn ma-btn--primary">
                      {t.inicio.primera}
                    </Link>
                  }
                >
                  {t.inicio.guarda}
                </EmptyState>
              </div>
            )}
          </div>

          <div className="ma-stack ma-stack--lg">
            {!vacio && (
              <Note tone="ojo" title={t.inicio.hoyArriesgas(money(riesgo))}>
                {t.ojoAlToque}
              </Note>
            )}
            <section className="ma-card" aria-labelledby="recientes-t">
              <div className="ma-row ma-row--between">
                <h2 id="recientes-t" className="ma-h2">
                  {t.nav.movimientos}
                </h2>
                <Link href="/app/movimientos" className="ma-btn ma-btn--ghost ma-btn--sm">
                  {t.inicio.verTodos}
                </Link>
              </div>
              {activityError && !activity ? (
                <ErrorNote error={activityError} onRetry={() => void refreshActivity()} />
              ) : activity === null ? (
                <MovementSkeleton rows={3} />
              ) : activity.length === 0 ? (
                <p className="ma-muted ma-small" style={{ paddingTop: 12 }}>
                  {t.inicio.aqui}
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
  const t = useAppDict();
  return (
    <header className="ma-top ma-top--home">
      <span className="ma-only-mobile">
        <PracticePill long />
      </span>
      <p className="ma-only-desk ma-top__title">{name ? t.inicio.hola(name) : t.inicio.tuBaul}</p>
      <Link href="/app/cuenta" aria-label={t.chrome.tuCuenta} className="ma-only-mobile" style={{ borderRadius: "50%" }}>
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
  const t = useAppDict();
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
          <Button variant="light" block onClick={enviar} busy={sending}>
            {t.inicio.enviarAhora}
          </Button>
          {puedeFrenar && <p className="ma-small" style={{ color: "var(--m-txt-on-azul)" }}>{t.inicio.siNoReconoces}</p>}
          {puedeFrenar && <HoldButton onDone={frenar} />}
        </div>
      ) : (
        puedeFrenar && <HoldButton onDone={frenar} hint={r.simulado ? t.inicio.noFuiYo : undefined} />
      )}
      <div className="ma-row ma-row--between">
        <Link href={`/app/retiro?id=${encodeURIComponent(r.id)}`} className="ma-link ma-small" style={{ color: "#fff", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
          {t.reloj.verDetalle}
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
  const copy = useAppDict().errores[vaultErrorCode(error)];
  return (
    <>
      <b>{copy.titulo}</b> {copy.detalle}
    </>
  );
}

function PendingChangeCard({ c }: { c: ConfigChange }) {
  const t = useAppDict();
  const cd = useCountdown(c.pedidoEl, c.aplicaEl);
  return (
    <Link href="/app/reglas" className="ma-card ma-row" style={{ textDecoration: "none" }}>
      <span className="ma-item__icon">
        <Clock />
      </span>
      <span className="ma-item__body">
        <span className="ma-item__title" style={{ display: "block" }}>
          {t.inicio.cambioEsperando}
        </span>
        <span className="ma-item__sub" style={{ display: "block" }}>
          {cd.vencido ? t.inicio.yaPuedes : t.inicio.sePuede(cd.restante?.short ?? "…")} · {t.inicio.siNoFuiste}
        </span>
      </span>
    </Link>
  );
}

/** Modo práctica: ensayar el freno con un retiro pedido «por otra persona». */
function PracticeIntruder() {
  const t = useAppDict();
  const { client } = useVault();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <section className="ma-card ma-card--flat ma-stack ma-stack--sm" aria-labelledby="ensayo-t">
      <h2 id="ensayo-t" className="ma-h3">
        {t.inicio.practicaT}
      </h2>
      <p className="ma-small ma-muted">{t.inicio.practica}</p>
      <Button
        variant="tinta"
        size="sm"
        busy={busy}
        busyLabel={t.comun.pidiendo}
        onClick={async () => {
          if (!client) return;
          setBusy(true);
          setError(null);
          try {
            await client.simulateIntruder();
            toast({ msg: t.inicio.toast });
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
        style={{ justifySelf: "start" }}
      >
        {t.inicio.simular}
      </Button>
      <ErrorNote error={error} />
    </section>
  );
}

const noop = () => () => {};
const DISMISS = "awanta:instalar:oculto";

function InstallCard() {
  const t = useAppDict();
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
    <section className="ma-card ma-row" aria-label={t.inicio.instalarAria}>
      <span className="ma-item__icon">
        <Download />
      </span>
      <span className="ma-item__body ma-small">
        {isIOS && !canPrompt ? (
          <>
            <b>{t.inicio.tenlaIos}</b>
            {t.inicio.tenlaIosB}
          </>
        ) : (
          <>
            <b>{t.inicio.tenla}</b>
            {t.inicio.tenlaB}
          </>
        )}
      </span>
      {canPrompt && (
        <Button size="sm" onClick={() => void prompt()}>
          {t.inicio.instalar}
        </Button>
      )}
      <button type="button" className="ma-btn ma-btn--ghost ma-btn--sm" onClick={close}>
        {t.inicio.ahoraNo}
      </button>
    </section>
  );
}
