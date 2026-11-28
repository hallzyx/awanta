import { landing as L } from "@/copy/landing";
import { AwantaSymbol } from "./brand";
import { IconCheck, IconHand, IconHourglass, IconPhone } from "./icons";
import { Reveal } from "./reveal";
import { Acento, Etiqueta, Numero, Wincha } from "./wincha";

const TONOS = ["calma", "espera", "frenar"] as const;

/**
 * 01 · Cómo funciona: tres pasos, cada uno con número, título corto, una línea y una
 * mini-pantalla que lo muestra. Al entrar en pantalla, una sola vez: los números aparecen,
 * la wincha que los une se desenrolla de 1 → 2 → 3 y el pin ladrillo la corta en el 3.
 */
export function LandingComo() {
  const C = L.como;
  return (
    <section id="como" aria-labelledby="como-title" className="seccion scroll-mt-16 bg-papel">
      <div className="contenedor">
        <Etiqueta n={1} tono="calma">
          {C.etiqueta}
        </Etiqueta>
        <h2 id="como-title" className="titular mt-6">
          {C.titulo} <Acento>{C.acento}</Acento>
        </h2>

        <Reveal className="mt-[var(--gap-bloque)]">
          <ol className="grid gap-14 md:grid-cols-3 md:gap-8">
            {C.pasos.map((p, k) => (
              <li key={p.titulo} className="relative">
                <div className="flex h-12 items-center gap-3">
                  <Numero n={k + 1} tono={TONOS[k]} size="lg" className="pop relative z-[1]" style={{ ["--i" as string]: k * 4 }} />
                  {/* Conector: la wincha une un paso con el siguiente (horizontal en escritorio) */}
                  {k < 2 && (
                    <span aria-hidden="true" className="-mr-5 hidden flex-1 md:block">
                      <Wincha horas={18} i={k * 4 + 1} />
                    </span>
                  )}
                </div>
                {/* En móvil, la wincha baja de un paso al siguiente */}
                {k < 2 && <span aria-hidden="true" className="conector-v dibuja dibuja-v md:hidden" style={{ ["--i" as string]: k * 4 + 1 }} />}
                <div className="-mt-11 pl-16 md:mt-0 md:pl-0">
                  <h3 className="mt-0 font-display text-[28px] font-bold leading-[1.05] tracking-[-0.02em] md:mt-6 md:text-[30px]">
                    {p.titulo}
                  </h3>
                  <p className="mt-3 max-w-[30ch] text-lg leading-snug text-tinta-700">{p.texto}</p>
                  <div className="tarjeta mini mt-8 flex min-h-[208px] flex-col justify-center p-5" aria-hidden="true">
                    {k === 0 && <IlusGuardar />}
                    {k === 1 && <IlusEspera />}
                    {k === 2 && <IlusFrenar />}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

function IlusGuardar() {
  const I = L.ilus;
  return (
    <div className="grid gap-2">
      <div className="fila flex items-center justify-between gap-3 rounded-2xl bg-arena-100 px-4 py-3" style={{ ["--i" as string]: 2 }}>
        <span className="flex items-center gap-2 font-semibold text-tinta-700">
          <IconPhone size={18} /> {I.app}
        </span>
        <b className="num text-tinta-700">680</b>
      </div>
      <div className="fila grid place-items-center" style={{ ["--i" as string]: 3 }}>
        <span className="num rounded-full bg-espera-100 px-3 py-0.5 text-[14px] font-bold text-espera-txt">↓ 2,000 USDC</span>
      </div>
      <div
        className="fila flex items-center justify-between gap-3 rounded-2xl bg-calma-50 px-4 py-3 ring-2 ring-calma-700/25"
        style={{ ["--i" as string]: 4 }}
      >
        <span className="flex items-center gap-2 font-bold">
          <AwantaSymbol size={24} ventana="#EEF6F3" /> {I.baul}
        </span>
        <span className="flex items-center gap-2">
          <b className="num saldo text-[24px] leading-none">2,000</b>
          <span className="pop grid h-6 w-6 place-items-center rounded-full bg-calma-700 text-white" style={{ ["--i" as string]: 7 }}>
            <IconCheck size={14} strokeWidth={3} />
          </span>
        </span>
      </div>
    </div>
  );
}

function IlusEspera() {
  const I = L.ilus;
  return (
    <div className="grid gap-5">
      <div className="fila grid gap-2" style={{ ["--i" as string]: 5 }}>
        <div className="flex items-center justify-between">
          <b className="num">20 USDC</b>
          <span className="chip chip-safe">
            <IconCheck size={13} strokeWidth={3} /> {I.instante}
          </span>
        </div>
        <span className="block h-[22px] pt-[6px]">
          <span className="wincha-instante dibuja block w-[18%]" style={{ ["--i" as string]: 6 }} />
        </span>
      </div>
      <div className="fila grid gap-2" style={{ ["--i" as string]: 7 }}>
        <div className="flex items-center justify-between">
          <b className="num">1,500 USDC</b>
          <span className="chip chip-wait">
            <IconHourglass size={13} /> {I.espera}
          </span>
        </div>
        <Wincha horas={24} i={8} />
      </div>
    </div>
  );
}

function IlusFrenar() {
  const I = L.ilus;
  return (
    <div className="grid justify-items-stretch gap-4">
      <div className="fila flex items-center justify-between" style={{ ["--i" as string]: 9 }}>
        <b className="num">1,500 USDC</b>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-frenar-600 text-white">
          <IconHand size={18} strokeWidth={2.4} />
        </span>
      </div>
      <Wincha horas={24} corte={0.3} i={9} />
      <div className="pop mx-auto mt-1 w-fit" style={{ ["--i" as string]: 13 }}>
        <div className="sello sello-mini">{I.frenado}</div>
      </div>
    </div>
  );
}
