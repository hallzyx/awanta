import Link from "next/link";
import { AwantaLogo } from "@/components/brand";
import { Estiron } from "@/components/estiron";
import { IconExternal } from "@/components/icons";
import { LandingHero } from "@/components/landing-hero";
import { LandingSabado } from "@/components/landing-sabado";
import { Mas } from "@/components/mas";
import { Recibo, ReciboBarras, ReciboFila, ReciboRegla, ReciboTotal } from "@/components/recibo";
import { Reveal } from "@/components/reveal";
import { landing as L, REPO_URL } from "@/copy/landing";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Awanta",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  inLanguage: "es-PE",
  description: L.hero.lead,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

/**
 * Landing v2 (docs/design/redesign/01-recommendation.md): cinco momentos, no ocho secciones.
 * 1 Hero: la palabra + «Pruébalo» · 2 El diálogo del sábado · 3 Lo que queda escrito (comprobante)
 * · 4 Preguntas como conversación · 5 Cierre «Awanta.»
 */
export default function Landing() {
  const E = L.escrito;
  const R = E.recibo;
  return (
    <div className="bg-cielo-grano text-tinta-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Rótulo de honestidad, siempre visible arriba */}
      <div role="note" className="bg-practica-100 text-practica-700">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-2 px-4 py-0 sm:py-1.5 text-center text-xs font-semibold">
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
        <nav aria-label="Principal" className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-2 sm:px-8 lg:px-10">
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
        {/* 1 · La palabra es el reloj */}
        <LandingHero />

        {/* 2 · El diálogo del sábado */}
        <LandingSabado />

        {/* 3 · Lo que queda escrito: el comprobante */}
        <section id="que-no-hace" aria-labelledby="escrito-title" className="scroll-mt-16 border-t-2 border-tinta-900">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-4 py-16 sm:px-8 md:py-24 lg:grid-cols-[1fr_minmax(0,600px)] lg:gap-16">
            <div className="lg:sticky lg:top-10 lg:self-start">
              <h2 id="escrito-title" className="t-oral text-[40px] sm:text-display-xl">
                {E.titulo}
              </h2>
              <p className="mt-4 max-w-[40ch] text-lg text-tinta-700 sm:text-xl">{E.lead}</p>
              <div className="mt-10 border-t-2 border-tinta-900 pt-4">
                <p className="flex items-baseline gap-3" aria-label={`${E.peorNumero} ${E.peorUnidad}`}>
                  <span className="num t-oral text-[132px] leading-[0.8] tracking-[-0.05em] sm:text-[200px] xl:text-[240px]">
                    {E.peorNumero}
                  </span>
                  <span className="t-oral text-[32px] sm:text-[44px]">{E.peorUnidad}</span>
                </p>
                <p className="mt-4 max-w-[34ch] text-lg font-semibold">{E.peorLabel}</p>
              </div>
            </div>

            <Reveal>
              <Recibo encabezado={R.encabezado} meta={R.meta} labelledBy="comprobante-title" className="mx-auto max-w-[600px]">
                <h3 id="comprobante-title" className="sr-only">
                  Comprobante de ejemplo: cómo funciona Awanta
                </h3>
                <p className="font-display text-[30px] font-bold leading-[1.05] sm:text-[40px]">
                  Tu app de pagos es para gastar. Awanta es para{" "}
                  <span className="bg-tinta-900 px-[0.14em] text-papel">guardar.</span>
                </p>
                <ReciboRegla />
                <ul aria-label="Partidas">
                  {R.partidas.map((p) => (
                    <ReciboFila key={p.label} label={p.label} value={p.value} tono={"tono" in p ? p.tono : undefined} />
                  ))}
                </ul>
                <ReciboTotal label={R.total} monto={R.totalMonto} />

                <p className="font-recibo text-[14px] font-bold tracking-[0.06em]">{R.noIncluyeTitulo}</p>
                <ul className="mt-2 grid gap-1.5">
                  {R.noIncluye.map((n) => (
                    <NoIncluye key={n}>{n}</NoIncluye>
                  ))}
                </ul>
                <Mas resumen={R.noIncluyeMasLabel(R.noIncluyeMas.length)} className="mt-1" resumenClassName="text-[15px] text-tinta-700">
                  <ul className="grid gap-1.5 pb-1">
                    {R.noIncluyeMas.map((n) => (
                      <NoIncluye key={n}>{n}</NoIncluye>
                    ))}
                  </ul>
                </Mas>

                <ReciboRegla />
                <p className="text-center font-recibo text-[13px] font-semibold tracking-[0.04em] text-practica-700">{R.practica}</p>
                <ReciboRegla />

                <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-tinta font-recibo text-[16px]">
                  {R.verCodigo}
                  <IconExternal size={16} />
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
                <p className="mt-2.5 text-center text-[15px] leading-snug text-recibo-gris">{R.pruebaNota}</p>
                <p className="mt-5 text-center font-recibo text-[13px] leading-relaxed tracking-[0.04em] text-recibo-gris">
                  {R.pie}
                  <br />
                  {R.pie2}
                </p>
                <ReciboBarras />
              </Recibo>
            </Reveal>
          </div>
        </section>

        {/* 4 · Preguntas como conversación */}
        <section id="preguntas" aria-labelledby="faq-title" className="scroll-mt-16 border-t-2 border-tinta-900 bg-papel">
          <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-8 md:py-24">
            <h2 id="faq-title" className="t-oral text-[40px] sm:text-display-xl">
              {L.faq.titulo}
            </h2>
            <dl className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
              {L.faq.items.map((f) => (
                <Pregunta key={f.q} q={f.q} a={f.a} />
              ))}
            </dl>
            <Mas resumen={L.faq.masLabel(L.faq.mas.length)} className="mt-8 border-t-2 border-cielo-2 pt-2" resumenClassName="text-lg text-tinta-900">
              <dl className="mt-4 grid gap-x-16 gap-y-8 md:grid-cols-2">
                {L.faq.mas.map((f) => (
                  <Pregunta key={f.q} q={f.q} a={f.a} />
                ))}
              </dl>
            </Mas>
          </div>
        </section>

        {/* 5 · Cierre: «Awanta.» con punto final */}
        <section aria-labelledby="final-title" className="border-t-2 border-tinta-900">
          <div className="mx-auto max-w-[1360px] px-4 pb-10 pt-14 sm:px-8 md:pt-20 lg:px-10">
            <Estiron horas={0} label="Awanta." className="estiron-landing" />
            <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
              <div>
                <h2 id="final-title" className="t-oral text-[40px] sm:text-display-xl">
                  {L.final.titulo}
                </h2>
                <p className="mt-3 max-w-[36ch] text-lg text-tinta-700 sm:text-xl">{L.final.sub}</p>
                <div className="mt-6 flex flex-col items-center gap-2 sm:flex-row sm:gap-6">
                  <Link href="/app?probar=1" className="btn btn-pill btn-tinta min-h-[56px] sm:w-auto">
                    {L.ctaProbar}
                  </Link>
                  <Link href="/app/crear" className="btn-link text-tinta-900">
                    {L.ctaCrear}
                  </Link>
                </div>
              </div>
              <div id="modo-practica" className="scroll-mt-16 rounded-[18px] bg-practica-100 p-5 text-practica-700 sm:p-6">
                <p className="chip bg-white text-practica-700">
                  <span className="chip-dot" aria-hidden="true" />
                  Modo práctica
                </p>
                <h3 className="mt-3 text-xl font-bold">{L.practica.titulo}</h3>
                <ul className="mt-2 grid gap-1.5">
                  {L.practica.cuerpo.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span aria-hidden="true">·</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-tinta-900">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-4 py-8 text-tinta-700 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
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

function NoIncluye({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2 text-[16px] leading-snug">
      <span aria-hidden="true" className="font-recibo font-bold">
        –
      </span>
      <span>{children}</span>
    </li>
  );
}

function Pregunta({ q, a }: { q: string; a: string }) {
  return (
    <div className="border-t-2 border-cielo-2 pt-4">
      <dt className="font-display text-[24px] font-bold leading-[1.1] sm:text-[28px]">{q}</dt>
      <dd className="mt-2.5 max-w-[46ch] text-[17px] leading-relaxed text-tinta-700 sm:text-lg">{a}</dd>
    </div>
  );
}
