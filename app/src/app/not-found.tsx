import Link from "next/link";
import { PalmIcon } from "@/components/app/icons";
import "@/styles/mano-tokens.css";
import "@/styles/app.css";

export default function NotFound() {
  return (
    <div className="ma">
      <main id="contenido" className="ma-content ma-content--task" style={{ minHeight: "100dvh", display: "grid", alignContent: "center" }}>
        <div className="ma-empty">
          <div className="ma-empty__art" aria-hidden="true">
            <PalmIcon className="palm" />
            <span className="badge" />
          </div>
          <h1 className="ma-title">Espérate: esta página no existe.</h1>
          <p>Tu plata no se movió. Vuelve a tu baúl para seguir.</p>
          <div className="ma-row" style={{ flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/app" className="ma-btn ma-btn--primary">
              Ir a mi baúl
            </Link>
            <Link href="/" className="ma-btn ma-btn--outline">
              Página principal
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
