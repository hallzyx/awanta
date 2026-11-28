import Link from "next/link";
import { mano } from "@/copy/landing-mano";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  const f = mano.footer;
  return (
    <footer className="m-footer">
      <div className="m-wrap">
        <div className="m-footer__top">
          <div className="m-footer__brand">
            <Wordmark className="m-footer__wordmark" />
            <p>{f.descripcion}</p>
          </div>
          {f.columnas.map((c) => (
            <nav key={c.titulo} className="m-footer__col" aria-label={c.titulo}>
              <p className="m-footer__h">{c.titulo}</p>
              <ul>
                {c.links.map((l) => {
                  const ext = l.href.startsWith("http");
                  return (
                    <li key={l.href}>
                      {ext ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label}
                          <span className="m-sr"> {f.externo}</span>
                        </a>
                      ) : l.href.startsWith("/") ? (
                        <Link href={l.href}>{l.label}</Link>
                      ) : (
                        <a href={l.href}>{l.label}</a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>
        <div id="modo-practica" className="m-footer__legal" tabIndex={-1}>
          <p className="m-footer__legal-t">
            <span className="m-band__light" aria-hidden="true" />
            {f.practicaTitulo}
          </p>
          <p>{f.practica}</p>
        </div>
        <div className="m-footer__bottom">
          <p>{f.derechos}</p>
          <p>{f.hecho}</p>
        </div>
      </div>
    </footer>
  );
}
