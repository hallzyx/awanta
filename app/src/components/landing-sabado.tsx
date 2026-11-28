"use client";

import { useRef, useState } from "react";
import { landing as L } from "@/copy/landing";
import { IconHand } from "./icons";
import { Recibo, ReciboFila, ReciboRegla, Sello } from "./recibo";

/**
 * «El diálogo del sábado»: la historia de Camila como guion (reemplaza la línea de tiempo).
 * El botón ladrillo «No fui yo, frenar» funciona en Modo práctica: no mueve nada, muestra
 * la respuesta de Awanta y el recibo con el sello FRENADO. El resultado se anuncia con
 * aria-live y el foco pasa a la respuesta.
 */
export function LandingSabado() {
  const S = L.sabado;
  const [frenado, setFrenado] = useState(false);
  const okRef = useRef<HTMLParagraphElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const frenar = () => {
    setFrenado(true);
    requestAnimationFrame(() => okRef.current?.focus());
  };
  const otraVez = () => {
    setFrenado(false);
    requestAnimationFrame(() => btnRef.current?.focus());
  };

  return (
    <section id="sabado" aria-labelledby="sabado-title" className="scroll-mt-16 border-t-2 border-tinta-900 bg-papel">
      <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-12 sm:px-8 md:pb-24 md:pt-20">
        <h2 id="sabado-title" className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-tinta-700">
          {S.titulo}
          <span className="chip chip-practica">
            <span className="chip-dot" aria-hidden="true" />
            Modo práctica
          </span>
        </h2>

        <div className={`grid gap-10 lg:gap-14 ${frenado ? "lg:grid-cols-[1fr_360px]" : ""}`}>
          <ol className="grid">
            <Linea who={S.awanta} meta={S.porTelegram}>
              <p className="dialogo">
                {S.aviso} <span className="text-espera-txt">{S.avisoHora}</span>
              </p>
              <p className="mt-2.5 text-lg text-tinta-700">{S.avisoSub}</p>
            </Linea>
            <Linea who={S.awanta}>
              <p className="dialogo">{S.pregunta}</p>
            </Linea>
            {!frenado ? (
              <Linea who={S.camila} meta={S.hora}>
                {/* El elemento de mayor peso de la sección: el ladrillo, grande, con la mano que dice «espera» */}
                <button
                  ref={btnRef}
                  type="button"
                  onClick={frenar}
                  className="btn btn-stop btn-pill frenar-grande min-h-[80px] px-8 font-display text-[26px] font-extrabold tracking-[-0.01em] sm:min-h-[100px] sm:w-auto sm:px-16 sm:text-[36px]"
                >
                  <IconHand size={34} strokeWidth={2.4} />
                  {S.frenar}
                </button>
                <p className="mt-3 text-[15px] text-tinta-700">{S.frenarNota}</p>
              </Linea>
            ) : (
              <>
                <Linea who={S.camila} meta={S.hora}>
                  <p className="dialogo text-tinta-700">{S.noFuiYo}</p>
                </Linea>
                <Linea who={S.awanta} meta={S.hora}>
                  <p ref={okRef} tabIndex={-1} className="dialogo text-calma-700 outline-none">
                    {S.listo}
                  </p>
                  <p className="mt-2.5 text-lg text-tinta-700">{S.listoSub}</p>
                  <button type="button" onClick={otraVez} className="btn-link mt-1 text-tinta-700">
                    {S.otraVez}
                  </button>
                </Linea>
              </>
            )}
          </ol>

          {/* El recibo aparece solo al frenar; el sello cae una vez */}
          <div className={frenado ? "lg:pt-10" : "sr-only"} aria-live="polite">
            {frenado ? (
              <Recibo
                as="div"
                encabezado={S.recibo.encabezado}
                meta={S.recibo.meta}
                className="mx-auto max-w-[360px] animate-rise lg:rotate-[1.2deg]"
              >
                <p className="font-display text-[26px] font-bold leading-tight">{S.recibo.titulo}</p>
                <p className="num mt-1 font-recibo text-[30px] font-bold tracking-[-0.03em]">
                  {S.recibo.monto} <small className="text-[14px] tracking-normal">USDC</small>
                </p>
                <Sello {...S.recibo.sello} />
                <ul>
                  {S.recibo.filas.map(([k, v]) => (
                    <ReciboFila key={k} label={k} value={v} />
                  ))}
                </ul>
                <ReciboRegla />
                <p className="text-center font-recibo text-[13px] font-semibold tracking-[0.04em] text-practica-700">
                  MODO PRÁCTICA · DINERO DE PRUEBA
                </p>
              </Recibo>
            ) : null}
          </div>
        </div>

        <p className="mt-14 max-w-[30ch] t-oral text-[30px] sm:text-[40px]">{S.cierre}</p>
        <p className="mt-3 text-[15px] text-tinta-700">{S.nota}</p>
      </div>
    </section>
  );
}

function Linea({ who, meta, children }: { who: string; meta?: string; children: React.ReactNode }) {
  return (
    <li className="mt-8 grid gap-1 sm:mt-9 sm:grid-cols-[130px_1fr] sm:gap-7">
      <p className="font-semibold leading-snug text-tinta-700 sm:pt-2 sm:text-right">
        <b className="mr-2 text-tinta-900 sm:mr-0 sm:block">{who}</b>
        {meta}
      </p>
      <div>{children}</div>
    </li>
  );
}
