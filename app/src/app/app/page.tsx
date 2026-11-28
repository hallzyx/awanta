"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AwantaSymbol } from "@/components/brand";
import { Screen, Spinner, TopBar } from "@/components/ui";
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
    router.push("/app/panel");
  };

  useEffect(() => {
    if (params.get("probar") === "1" && !auto.current) {
      auto.current = true;
      // Desde la landing: entra directo al baúl de práctica.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void probar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <>
      <TopBar />
      <Screen className="gap-6">
        <div className="mt-4 grid place-items-center" aria-hidden="true">
          <div className="grid h-44 w-44 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_45%,#DDEDE8,#FAF6EF_70%)]">
            <AwantaSymbol size={108} />
          </div>
        </div>
        <div className="grid gap-3">
          <h1 className="font-display text-[2rem] font-semibold leading-[1.12] tracking-[-0.015em]">{t.p1.titulo}</h1>
          <p className="text-md text-tinta-700">{t.p1.sub}</p>
        </div>
        <ol className="grid gap-3" aria-label={t.p1.pasosLabel}>
          {t.p1.pasos.map((p, i) => (
            <li
              key={p}
              className="flex animate-rise items-start gap-3"
              style={{ animationDelay: `${i * 150}ms` }}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-calma-100 text-xs font-bold text-calma-700">
                {i + 1}
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ol>

        <div className="mt-auto grid gap-3">
          {loading ? (
            <div className="btn btn-secondary" aria-busy="true">
              <Spinner /> {t.global.cargando}
            </div>
          ) : vault ? (
            <Link href="/app/panel" className="btn btn-primary">
              {t.p1.ctaEntrar}
            </Link>
          ) : (
            <Link href="/app/crear" className="btn btn-primary">
              {t.p1.ctaCrear}
            </Link>
          )}
          <button type="button" className="btn btn-secondary" onClick={probar} disabled={trying} aria-busy={trying}>
            {trying ? <Spinner /> : null}
            {t.p1.ctaProbar}
          </button>
          <p className="text-center text-xs text-tinta-500">{t.p1.ctaProbarNota}</p>
        </div>
        <div className="grid justify-items-center gap-1 text-center">
          <p className="text-xs text-tinta-500">{t.p1.pie}</p>
          <Link href="/#que-puede" className="btn-link text-sm">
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
