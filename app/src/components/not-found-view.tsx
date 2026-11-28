import Link from "next/link";
import { PalmIcon } from "@/components/app/icons";
import { landingPath, type Lang } from "@/i18n/config";
import "@/styles/mano-tokens.css";
import "@/styles/app.css";

const COPY: Record<Lang, { t: string; p: string; app: string; home: string }> = {
  es: {
    t: "Espérate: esta página no existe.",
    p: "Tu plata no se movió. Vuelve a tu baúl para seguir.",
    app: "Ir a mi baúl",
    home: "Página principal",
  },
  en: {
    t: "Hold on: this page doesn't exist.",
    p: "Your money didn't move. Go back to your vault to keep going.",
    app: "Go to my vault",
    home: "Home page",
  },
};

/** Página 404 compartida por la landing ([lang]) y la app (/app). */
export function NotFoundView({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  return (
    <div className="ma">
      <main id="contenido" className="ma-content ma-content--task" style={{ minHeight: "100dvh", display: "grid", alignContent: "center" }}>
        <div className="ma-empty">
          <div className="ma-empty__art" aria-hidden="true">
            <PalmIcon className="palm" />
            <span className="badge" />
          </div>
          <h1 className="ma-title">{c.t}</h1>
          <p>{c.p}</p>
          <div className="ma-row" style={{ flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/app" className="ma-btn ma-btn--primary">
              {c.app}
            </Link>
            <Link href={landingPath(lang)} className="ma-btn ma-btn--outline">
              {c.home}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
