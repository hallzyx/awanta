"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Estiron } from "@/components/estiron";
import { Mas } from "@/components/mas";
import { Screen, Spinner, TopBar } from "@/components/ui";
import { Acento, Numero } from "@/components/wincha";
import { t } from "@/copy/es-PE";
import { useVault } from "@/lib/store";

function Welcome() {
  const { client, vault, loading } = useVault();
  const router = useRouter();
  const params = useSearchParams();
  const [trying, setTrying] = useState(false);
  const auto = useRef(false);

  const probar = async () => {
    setTrying(true);
    await client.loadDemo();
    router.replace("/app/inicio");
  };

  // P1 va sobre el cielo «panza de burro» (como la landing); P2–P6 van sobre papel.
  useEffect(() => {
    document.documentElement.dataset.cielo = "true";
    return () => {
      delete document.documentElement.dataset.cielo;
    };
  }, []);

  useEffect(() => {
    if (params.get("probar") === "1" && !auto.current) {
      auto.current = true;
      // Desde la landing: entra directo al baúl de práctica.
      void probar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <>
      {/* P1 va sobre el cielo «panza de burro», como la landing; P2–P6 van sobre papel */}
      <TopBar brand />
      <Screen className="gap-8">
        <div className="mt-2">
          <Estiron
            horas={24}
            estirarAlEntrar
            label={t.p1.palabraLabel}
            style={{ ["--estiron-size" as string]: "clamp(84px, 26vw, 128px)" }}
          />
          <p className="mt-2 text-[15px] font-semibold text-tinta-700">{t.p1.palabraNota}</p>
        </div>
        <div className="grid gap-4">
          {/* Dos tonos: la palabra de acento lleva la wincha (mismo sistema que la landing) */}
          <h1 className="titular titular-app">
            {t.p1.titulo.slice(0, -t.p1.tituloAcento.length)}
            <Acento>{t.p1.tituloAcento}</Acento>
          </h1>
          <p className="text-lg text-tinta-700">{t.p1.sub}</p>
        </div>
        {/* «Cómo funciona en 30 s»: detrás de un toque; el subtítulo ya lo dice */}
        <Mas resumen={t.p1.pasosLabel} className="tarjeta px-5 py-1" resumenClassName="text-tinta-900">
          <ol className="grid gap-4 pb-4 pt-2">
            {t.p1.pasos.map((p, i) => (
              <li key={p} className="flex items-center gap-3">
                <Numero n={i + 1} tono={(["calma", "espera", "frenar"] as const)[i]} />
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </Mas>

        <div className="mt-auto grid gap-3">
          {loading ? (
            <div className="btn btn-pill btn-linea" aria-busy="true">
              <Spinner /> {t.global.cargando}
            </div>
          ) : vault ? (
            <Link href="/app/inicio" className="btn btn-pill btn-tinta shadow-soft">
              {t.p1.ctaEntrar}
            </Link>
          ) : (
            <Link href="/app/crear" className="btn btn-pill btn-tinta shadow-soft">
              {t.p1.ctaCrear}
            </Link>
          )}
          <button type="button" className="btn btn-pill btn-linea" onClick={probar} disabled={trying} aria-busy={trying}>
            {trying ? <Spinner /> : null}
            {t.p1.ctaProbar}
          </button>
          <p className="text-center text-xs text-tinta-700">{t.p1.ctaProbarNota}</p>
        </div>
        <div className="grid justify-items-center gap-1 text-center">
          <p className="text-xs font-semibold text-tinta-700">{t.p1.pie}</p>
          <Link href="/#que-no-hace" className="btn-link text-sm text-tinta-900 hover:text-black">
            {t.global.queNoHaceLink}
          </Link>
        </div>
      </Screen>
    </>
  );
}

export default function WelcomePage() {
  return (
    <Suspense>
      <Welcome />
    </Suspense>
  );
}
