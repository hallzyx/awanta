// Help (/app/help). Static answers about what leaves now, what waits, and who can stop it.

import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/app/shell";
import { appDict } from "@/i18n/app";
import { landingPath } from "@/i18n/config";
import { getLang } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = appDict(await getLang());
  return { title: t.meta.ayuda };
}

export default async function AyudaPage() {
  const lang = await getLang();
  const t = appDict(lang).ayuda;
  return (
    <>
      <TopBar width="narrow" title={t.titulo} back="/app/account" />
      <main id="contenido" className="ma-content ma-content--narrow" tabIndex={-1}>
        <div className="ma-stack ma-stack--lg">
          <section className="ma-card ma-card--azul ma-stack on-dark" aria-labelledby="como-t">
            <h2 id="como-t" className="ma-h2">
              {t.comoT}
            </h2>
            <ol className="ma-stack">
              {t.pasos.map((p, i) => (
                <li key={p.t} className="ma-row" style={{ alignItems: "flex-start" }}>
                  <span className="ma-avatar ma-avatar--sm" style={{ background: "var(--m-lima)", color: "var(--m-tinta)" }} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <b>{p.t}.</b> <span style={{ color: "var(--m-txt-on-azul)" }}>{p.d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section className="ma-stack ma-stack--sm" aria-labelledby="faq-t">
            <h2 id="faq-t" className="ma-h2">
              {t.faqT}
            </h2>
            {t.faq.map((f) => (
              <details key={f.q} className="ma-details" name="ayuda">
                <summary>{f.q}</summary>
                <div>{f.a}</div>
              </details>
            ))}
          </section>
          <p className="ma-small ma-muted">
            {t.pieA}
            <Link className="ma-link" href={landingPath(lang)}>
              {t.pieLink}
            </Link>
            {t.pieB}
          </p>
        </div>
      </main>
    </>
  );
}
