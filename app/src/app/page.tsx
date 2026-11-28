import Link from "next/link";
import { AwantaLogo, AwantaSymbol } from "@/components/brand";
import { IconCheck, IconChevron, IconExternal, IconMinus } from "@/components/icons";
import { LandingComo } from "@/components/landing-como";
import { LandingHero } from "@/components/landing-hero";
import { LandingSabado } from "@/components/landing-sabado";
import { Mas } from "@/components/mas";
import { Reveal } from "@/components/reveal";
import { Acento, Etiqueta, Wincha } from "@/components/wincha";
import { landing as L, REPO_URL } from "@/copy/landing";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Awanta",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  inLanguage: "es-PE",
  description: "Tu baúl de dólares digitales (USDC): lo grande espera y, si no fuiste tú, lo frenas.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const DATO_COLOR = { espera: "text-espera-700", calma: "text-calma-700", tinta: "text-tinta-900" } as const;

/**
 * Landing · identidad «La Tapa» (docs/design/identity/03-recomendacion.md).
 * Una secuencia didáctica unida por la costura del baúl (cada puntada = una hora):
 * Hero (cielo) → 01 Cómo funciona (papel) → 02 Míralo en acción (cielo) → 03 Lo peor tiene tope
 * (papel) → 04 Por qué confiar (arena) → 05 Lo que no hace (noche) → 06 Preguntas (papel) → Cierre (cielo).
 */
export default function Landing() {
  const P = L.peor;
  const T = L.pruebas;
  const N = L.noHace;
  return (
    <div className="bg-cielo-grano text-tinta-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Rótulo de honestidad, siempre visible arriba */}
      <div role="note" className="banda-practica">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-2 px-4 py-0 text-center text-xs font-semibold sm:py-1.5">
          <span>
            <span className="chip-dot mr-2 align-middle" aria-hidden="true" />
            <span className="sm:hidden">{L.ribbonCorto}</span>
            <span className="hidden sm:inline">{L.ribbon}</span>
          </span>
          <a href="#modo-practica" className="inline-flex min-h-touch items-center underline underline-offset-[3px] sm:min-h-0">
            {L.ribbonLink}
          </a>
        </div>
      </div>

      <header>
        <nav aria-label="Principal" className="contenedor flex items-center justify-between gap-4 py-3">
          <Link href="/" className="inline-flex min-h-touch items-center rounded-md" aria-label="Awanta, inicio">
            <AwantaLogo size={30} ventana="#DCDDD9" />
          </Link>
          <ul className="hidden items-center gap-1 md:flex">
            {L.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="inline-flex min-h-touch items-center rounded-md px-3 font-medium text-tinta-900 hover:underline">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <Link href="/app?probar=1" className="btn btn-pill btn-tinta btn-auto min-h-touch px-5 text-sm sm:text-md">
            {L.ctaProbar}
          </Link>
        </nav>
      </header>

      <main id="contenido">
        <LandingHero />
        <LandingComo />
        <LandingSabado />

        {/* 03 · Lo peor tiene tope: tarjeta de dato grande + la wincha como barra */}
        <section aria-labelledby="peor-title" className="seccion bg-papel">
          <div className="contenedor">
            <Etiqueta n={3} tono="calma">
              {P.etiqueta}
            </Etiqueta>
            <h2 id="peor-title" className="titular mt-6">
              {P.titulo} <Acento tono="calma">{P.acento}</Acento>
            </h2>
            <Reveal className="mt-[var(--gap-bloque)]">
              <div className="tarjeta grid gap-10 rounded-[28px] p-6 sm:p-10 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-16 lg:p-14">
                <div>
                  <p className="flex items-baseline gap-3 text-calma-700" aria-label={`${P.numero} ${P.unidad}`}>
                    <span className="num t-oral text-[120px] leading-[0.8] tracking-[-0.05em] sm:text-[176px]">{P.numero}</span>
                    <span className="t-oral text-[32px] sm:text-[44px]">{P.unidad}</span>
                  </p>
                  <p className="mt-6 max-w-[32ch] text-lg font-semibold leading-snug">{P.linea}</p>
                </div>
                {/* El baúl como una barra: un trocito calma sale hoy, todo lo demás espera */}
                <div>
                  <p className="font-semibold text-tinta-700">{P.total}</p>
                  <div className="mt-4 flex h-16 overflow-hidden rounded-2xl" aria-hidden="true">
                    <span className="dibuja h-full w-[10%] min-w-[28px] bg-calma-700" />
                    <span
                      className="dibuja h-full flex-1 bg-espera-100"
                      style={{
                        ["--i" as string]: 3,
                        backgroundImage:
                          "repeating-linear-gradient(90deg, var(--wincha-tick) 0 2px, transparent 2px 14px)",
                        backgroundSize: "100% 40%",
                        backgroundPosition: "bottom",
                        backgroundRepeat: "no-repeat",
                      }}
                    />
                  </div>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    <li className="flex items-center gap-2 font-semibold">
                      <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full bg-calma-700" />
                      {P.sale}
                    </li>
                    <li className="flex items-center gap-2 font-semibold text-espera-txt">
                      <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full bg-espera-400" />
                      {P.espera}
                    </li>
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 04 · Por qué confiar: tres tarjetas de dato */}
        <section aria-labelledby="pruebas-title" className="seccion bg-arena25">
          <div className="contenedor">
            <Etiqueta n={4}>{T.etiqueta}</Etiqueta>
            <h2 id="pruebas-title" className="titular mt-6">
              {T.titulo} <Acento>{T.acento}</Acento>
            </h2>
            <Reveal className="mt-[var(--gap-bloque)]">
              <ul className="grid gap-[var(--gap-tarjeta)] md:grid-cols-3">
                {T.tarjetas.map((c, k) => (
                  <li key={c.dato} className="tarjeta fila flex flex-col p-6 sm:p-8" style={{ ["--i" as string]: k * 2 }}>
                    <p className={`t-oral text-[64px] leading-[0.9] sm:text-[76px] ${DATO_COLOR[c.tono]}`}>{c.dato}</p>
                    <h3 className="mt-4 font-display text-[24px] font-bold leading-tight">{c.titulo}</h3>
                    <p className="mt-2 text-lg leading-snug text-tinta-700">{c.texto}</p>
                    {k === 2 && (
                      <a
                        href={REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-link mt-4 text-tinta-900"
                      >
                        {T.verCodigo}
                        <IconExternal size={16} />
                        <span className="sr-only">(se abre en otra pestaña)</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* 05 · Bloque oscuro de contraste: lo que NO hace (3 visibles + 3 plegadas) */}
        <section id="que-no-hace" aria-labelledby="nohace-title" className="seccion scroll-mt-16 bg-noche text-papel">
          <div className="contenedor">
            <Etiqueta n={5} tono="noche" oscura>
              {N.etiqueta}
            </Etiqueta>
            <h2 id="nohace-title" className="titular mt-6">
              {N.titulo} <Acento tono="noche">{N.acento}</Acento> {N.fin}
            </h2>
            <Reveal className="mt-[var(--gap-bloque)]">
              <ul className="grid gap-[var(--gap-tarjeta)] md:grid-cols-3">
                {N.items.map((it, k) => (
                  <li key={it.titulo} className="tarjeta-noche fila p-6 sm:p-8" style={{ ["--i" as string]: k * 2 }}>
                    <span
                      aria-hidden="true"
                      className="grid h-10 w-10 place-items-center rounded-full border-2 border-espera-300 text-espera-300"
                    >
                      <IconMinus size={18} strokeWidth={2.6} />
                    </span>
                    <h3 className="mt-5 font-display text-[24px] font-bold leading-tight">{it.titulo}</h3>
                    <p className="mt-2 text-lg leading-snug text-noche-txt2">{it.texto}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Mas resumen={N.masLabel(N.mas.length)} className="mt-8" resumenClassName="text-lg text-papel">
              <ul className="mt-4 grid gap-3 md:grid-cols-3 md:gap-[var(--gap-tarjeta)]">
                {N.mas.map((m) => (
                  <li key={m} className="flex gap-3 text-[17px] leading-snug text-noche-txt2">
                    <span aria-hidden="true" className="font-bold text-espera-300">
                      –
                    </span>
                    {m}
                  </li>
                ))}
              </ul>
            </Mas>
          </div>
        </section>

        {/* 06 · Preguntas: tarjetas plegables (5 + «ver más») */}
        <section id="preguntas" aria-labelledby="faq-title" className="seccion scroll-mt-16 bg-papel">
          <div className="contenedor">
            <Etiqueta n={6}>{L.faq.etiqueta}</Etiqueta>
            <h2 id="faq-title" className="titular mt-6">
              {L.faq.titulo} <Acento>{L.faq.acento}</Acento>
            </h2>
            <div className="mt-[var(--gap-bloque)] grid items-start gap-4 md:grid-cols-2 md:gap-5">
              {L.faq.items.map((f) => (
                <Pregunta key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
            <Mas resumen={L.faq.masLabel(L.faq.mas.length)} className="mt-6" resumenClassName="text-lg text-tinta-900">
              <div className="mt-4 grid items-start gap-4 md:grid-cols-2 md:gap-5">
                {L.faq.mas.map((f) => (
                  <Pregunta key={f.q} q={f.q} a={f.a} />
                ))}
              </div>
            </Mas>
          </div>
        </section>

        {/* Cierre: «Awanta.» sin «a» de espera: la wincha se enrolla */}
        <section aria-labelledby="final-title" className="seccion pb-16">
          <div className="contenedor">
            <p className="flex items-end gap-4" role="img" aria-label="Awanta">
              <span aria-hidden="true" className="w-[clamp(64px,13vw,170px)] shrink-0 [&>svg]:h-auto [&>svg]:w-full">
                <AwantaSymbol size={180} />
              </span>
              <span aria-hidden="true" className="wordmark text-[clamp(4.5rem,16vw,13rem)] leading-[0.8]">
                awanta
              </span>
            </p>
            <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_minmax(0,480px)] lg:items-center">
              <div>
                <h2 id="final-title" className="titular">
                  {L.final.titulo} <Acento>{L.final.acento}</Acento>
                </h2>
                <p className="bajada mt-6">{L.final.sub}</p>
                <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-8">
                  <Link href="/app?probar=1" className="btn btn-pill btn-tinta min-h-[56px] px-8 shadow-soft sm:w-auto">
                    {L.ctaProbar}
                  </Link>
                  <Link href="/app/crear" className="btn-link text-tinta-900">
                    {L.ctaCrear}
                  </Link>
                </div>
              </div>
              <div id="modo-practica" className="scroll-mt-16 rounded-card bg-practica-100 p-6 text-practica-700 sm:p-8">
                <p className="chip bg-white text-practica-700">
                  <span className="chip-dot" aria-hidden="true" />
                  Modo práctica
                </p>
                <h3 className="mt-4 text-xl font-bold">{L.practica.titulo}</h3>
                <ul className="mt-3 grid gap-2">
                  {L.practica.cuerpo.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <IconCheck size={18} strokeWidth={2.4} className="mt-1 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-16" aria-hidden="true">
              <Wincha horas={48} dibuja={false} />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-cielo-grano">
        <div className="contenedor flex flex-col gap-6 pb-10 pt-2 text-tinta-700 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1.5">
            <span className="text-tinta-900">
              <AwantaLogo size={26} ventana="#DCDDD9" />
            </span>
            <p className="t-oral text-[22px] text-tinta-900">{L.tagline}</p>
            <p className="text-xs">{L.footer.hecho}</p>
          </div>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
            <li>
              <a href={REPO_URL} className="inline-flex min-h-touch items-center underline underline-offset-[3px]" rel="noopener noreferrer">
                {L.footer.codigo}
              </a>
            </li>
            <li>{L.footer.licencia}</li>
            <li className="chip chip-practica">{L.footer.practica}</li>
          </ul>
        </div>
      </footer>
    </div>
  );
}

function Pregunta({ q, a }: { q: string; a: string }) {
  return (
    <details className="pregunta tarjeta tarjeta-toque">
      <summary className="flex min-h-[64px] items-center justify-between gap-4 px-6 py-4">
        <span className="font-display text-[21px] font-bold leading-tight sm:text-[23px]">{q}</span>
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-papel">
          <IconChevron size={18} className="mas-chevron" />
        </span>
      </summary>
      <p className="px-6 pb-6 text-[17px] leading-relaxed text-tinta-700">{a}</p>
    </details>
  );
}
