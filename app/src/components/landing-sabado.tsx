"use client";

import { useRef, useState } from "react";
import { landing as L } from "@/copy/landing";
import { AwantaSymbol } from "./brand";
import { IconCheck, IconHand, IconHourglass } from "./icons";
import { Recibo, ReciboFila, ReciboRegla, Sello } from "./recibo";
import { Acento, Etiqueta, useEnVista, Wincha } from "./wincha";

/**
 * 02 · Míralo en acción: el aviso de Telegram que le llega a Camila, el panel con la espera
 * avanzando y, al tocar «No fui yo, frenar» (Modo práctica, no mueve nada), la wincha se corta,
 * el panel pasa a calma y cae el recibo con el sello FRENADO.
 * Único movimiento ambiental de la página: la hora que se está yendo late en la wincha del panel,
 * solo mientras la sección está en pantalla y hasta frenar.
 */
export function LandingSabado() {
  const S = L.sabado;
  const [frenado, setFrenado] = useState(false);
  const okRef = useRef<HTMLParagraphElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [ref, visto] = useEnVista<HTMLElement>();

  const frenar = () => {
    setFrenado(true);
    requestAnimationFrame(() => okRef.current?.focus());
  };
  const otraVez = () => {
    setFrenado(false);
    requestAnimationFrame(() => btnRef.current?.focus());
  };

  return (
    <section
      ref={ref}
      id="sabado"
      aria-labelledby="sabado-title"
      data-en-vista={visto && !frenado}
      className="seccion scroll-mt-16"
    >
      <div className="contenedor">
        <Etiqueta n={2} tono="espera">
          {S.etiqueta}
        </Etiqueta>
        <h2 id="sabado-title" className="titular mt-6">
          {S.titulo} <Acento>{S.acento}</Acento>
        </h2>
        <p className="bajada mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
          {S.escena}
          <span className="chip chip-practica">
            <span className="chip-dot" aria-hidden="true" />
            Modo práctica
          </span>
        </p>

        <div className="mt-[var(--gap-bloque)] grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          {/* El teléfono con el chat */}
          <div className="telefono mx-auto w-full max-w-[420px] px-3 pb-5 pt-4 sm:px-4">
            <p className="flex items-center gap-2.5 rounded-2xl bg-white/70 px-3 py-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-papel ring-1 ring-tinta-900/10">
                <AwantaSymbol size={24} />
              </span>
              <span className="leading-tight">
                <b className="block">{S.bot}</b>
                <span className="text-[14px] text-tinta-700">{S.porTelegram}</span>
              </span>
            </p>
            <ol className="mt-4 grid gap-3 mini">
              <li className="burbuja max-w-[92%] p-4">
                <p className="text-[17px] font-semibold leading-snug">{S.aviso}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-espera-100 px-2.5 py-0.5 text-[15px] font-bold text-espera-txt">
                  <IconHourglass size={15} /> {S.avisoHora}
                </p>
              </li>
              <li className="burbuja max-w-[92%] p-4 text-[17px] font-semibold">{S.pregunta}</li>
              {!frenado ? (
                <li className="pt-2">
                  <button
                    ref={btnRef}
                    type="button"
                    onClick={frenar}
                    className="btn btn-stop btn-pill frenar-grande min-h-[72px] font-display text-[24px] font-extrabold tracking-[-0.01em] sm:text-[26px]"
                  >
                    <IconHand size={28} strokeWidth={2.4} />
                    {S.frenar}
                  </button>
                </li>
              ) : (
                <>
                  <li className="burbuja burbuja-yo fila ml-auto max-w-[80%] px-4 py-3 text-[17px] font-semibold">
                    {S.noFuiYo} <span className="ml-1 text-[13px] font-normal text-tinta-700">{S.hora}</span>
                  </li>
                  <li className="burbuja fila max-w-[92%] p-4" style={{ ["--i" as string]: 2 }}>
                    <p ref={okRef} tabIndex={-1} className="flex items-start gap-2 text-[18px] font-bold leading-snug text-calma-700 outline-none">
                      <IconCheck size={20} strokeWidth={2.6} className="mt-0.5 shrink-0" />
                      {S.listo}
                    </p>
                  </li>
                  <li className="text-center">
                    <button type="button" onClick={otraVez} className="btn-link text-tinta-900">
                      {S.otraVez}
                    </button>
                  </li>
                </>
              )}
            </ol>
          </div>

          {/* Lo que ves en tu baúl: espera → frenado. El recibo cae solo al frenar. */}
          <div aria-live="polite" className="grid gap-6">
            <div className="tarjeta mini p-5 sm:p-6" aria-hidden="true">
              <p className="text-[15px] font-medium text-tinta-700">{S.panel.saldo}</p>
              <p className="num saldo text-[44px] leading-none">
                {S.panel.monto} <span className="font-ui text-lg font-semibold tracking-normal text-tinta-700">USDC</span>
              </p>
              <div
                className={`mt-5 rounded-card-sm p-4 transition-colors duration-[var(--mov-calma)] ${frenado ? "bg-calma-50" : "bg-espera-100"}`}
              >
                <p className="flex items-center gap-2.5">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${frenado ? "bg-calma-700 text-white" : "bg-espera-300 text-tinta-900"}`}
                  >
                    {frenado ? <IconCheck size={18} strokeWidth={2.6} /> : <IconHourglass size={18} />}
                  </span>
                  <span className="leading-tight">
                    <b className="num block">{frenado ? S.panel.frenado : S.panel.espera}</b>
                    <span className="text-[14px] text-tinta-700">{frenado ? S.panel.frenadoSub : S.panel.sale}</span>
                  </span>
                </p>
                <div className="mt-4" key={String(frenado)}>
                  {frenado ? <Wincha horas={24} encendidas={0} corte={23 / 24} /> : <Wincha horas={24} encendidas={23} tic />}
                </div>
              </div>
            </div>

            {/* Hueco del recibo: aquí cae cuando frenas (silueta decorativa, sin texto) */}
            {!frenado && (
              <div aria-hidden="true" className="mx-auto hidden w-full max-w-[400px] gap-3 rounded-card border-2 border-dashed lg:grid border-tinta-900/15 p-6">
                <span className="mx-auto h-4 w-28 rounded-full bg-tinta-900/10" />
                <span className="h-3 w-full rounded-full bg-tinta-900/[0.06]" />
                <span className="mx-auto my-2 h-14 w-44 rounded-xl border-[3px] border-dashed border-frenar-600/30" />
                <span className="h-3 w-4/5 rounded-full bg-tinta-900/[0.06]" />
                <span className="h-3 w-3/5 rounded-full bg-tinta-900/[0.06]" />
              </div>
            )}
            {frenado && (
              <Recibo
                as="div"
                encabezado={S.recibo.encabezado}
                meta={S.recibo.meta}
                className="mx-auto w-full max-w-[400px] animate-rise lg:rotate-[1.2deg]"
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
            )}
          </div>
        </div>

        <p className="mt-10 text-center text-[15px] text-tinta-700 lg:text-left">{S.nota}</p>
      </div>
    </section>
  );
}
