import Link from "next/link";
import { AwantaLogo, AwantaSymbol, Hourglass } from "@/components/brand";
import {
  IconBook,
  IconCheck,
  IconCode,
  IconExternal,
  IconHand,
  IconLock,
  IconMinus,
  IconReceipt,
  IconShield,
} from "@/components/icons";
import { LandingDemo } from "@/components/landing-demo";
import { GrainsGlass } from "@/components/presets";
import { Reveal } from "@/components/reveal";
import { landing as L, REPO_URL } from "@/copy/landing";
import { formatUSDC } from "@/lib/format";
import { PRESET_ORDER, PRESETS } from "@/lib/mock";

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

function Kicker({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-calma-700">{children}</p>;
}

function SectionTitle({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[2.5rem]">
      {children}
    </h2>
  );
}

export default function Landing() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Rótulo de honestidad, siempre visible arriba */}
      <div role="note" className="bg-practica-100 text-practica-700">
        <div className="mx-auto max-w-6xl px-4 py-2 text-center text-xs font-semibold">
          <span>
            <span className="chip-dot mr-2 align-middle" aria-hidden="true" />
            {L.ribbon}
          </span>{" "}
          <a href="#modo-practica" className="inline-flex min-h-touch items-center underline underline-offset-[3px] sm:min-h-0">
            {L.ribbonLink}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-arena-200/70 bg-arena-50/90 backdrop-blur supports-[backdrop-filter]:bg-arena-50/75">
        <nav aria-label="Principal" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link href="/" className="inline-flex min-h-touch items-center rounded-md" aria-label="Awanta, inicio">
            <AwantaLogo size={34} />
          </Link>
          <ul className="hidden items-center gap-1 md:flex">
            {L.nav.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="inline-flex min-h-touch items-center rounded-md px-3 font-medium text-tinta-700 hover:bg-arena-100 hover:text-tinta-900"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <Link href="/app?probar=1" className="btn btn-primary btn-auto min-h-touch px-4 text-sm sm:text-md">
            {L.ctaProbar}
          </Link>
        </nav>
      </header>

      <main id="contenido">
        {/* ---------------- HERO ---------------- */}
        <section aria-labelledby="hero-title" className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,#EEF6F3,transparent_65%)]"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pb-24 md:pt-16">
            <div>
              <p className="chip chip-safe mb-5 animate-rise">
                <AwantaSymbol size={18} />
                {L.hero.eyebrow}
              </p>
              <h1
                id="hero-title"
                className="animate-rise font-display text-5xl font-semibold tracking-[-0.025em] [animation-delay:80ms]"
              >
                <span className="sr-only">Awanta: </span>
                {L.hero.titleA}{" "}
                <span className="relative whitespace-nowrap italic text-calma-700">
                  {L.hero.titleB}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 16"
                    preserveAspectRatio="none"
                    className="absolute -bottom-2 left-0 h-3 w-full text-espera-400"
                  >
                    <path d="M3 11C70 4 160 3 297 9" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-[34ch] animate-rise text-lg text-tinta-700 [animation-delay:160ms] sm:text-xl">
                {L.hero.lead}
              </p>
              <div className="mt-8 flex animate-rise flex-col gap-3 [animation-delay:240ms] sm:flex-row">
                <Link href="/app?probar=1" className="btn btn-primary sm:w-auto sm:px-7">
                  {L.ctaProbar}
                </Link>
                <a href="#como-funciona" className="btn btn-secondary sm:w-auto sm:px-7">
                  {L.hero.secondary}
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-tinta-700" aria-label="Señales de confianza">
                {L.hero.trust.map((s) => (
                  <li key={s} className="inline-flex items-center gap-1.5">
                    <IconCheck size={18} className="text-calma-700" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <LandingDemo />
          </div>
        </section>

        {/* ---------------- CÓMO FUNCIONA ---------------- */}
        <section id="como-funciona" aria-labelledby="como-title" className="scroll-mt-20 border-y border-arena-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="max-w-2xl">
              <Kicker>{L.pasos.kicker}</Kicker>
              <SectionTitle id="como-title">{L.pasos.titulo}</SectionTitle>
              <p className="mt-4 text-lg text-tinta-700">{L.pasos.sub}</p>
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {L.pasos.items.map((p, i) => (
                <Reveal as="li" key={p.titulo} delay={i * 150} className="flex flex-col rounded-lg border border-arena-200 bg-arena-50 p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-calma-700 font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="text-calma-700" aria-hidden="true">
                      {i === 0 ? <AwantaSymbol size={36} /> : i === 1 ? <Hourglass size={40} /> : <IconHand size={34} />}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold leading-snug">{p.titulo}</h3>
                  <p className="mt-2 text-tinta-700">{p.cuerpo}</p>
                  {i === 1 && (
                    <div className="mt-5 grid gap-2" aria-label="Ejemplo con el preset Equilibrado">
                      <div className="flex items-center justify-between gap-2 rounded-md bg-calma-50 px-3 py-2">
                        <span className="num font-bold">{L.pasos.ejemploChico.monto}</span>
                        <span className="chip chip-safe">{L.pasos.ejemploChico.label}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-md bg-espera-100 px-3 py-2">
                        <span className="num whitespace-nowrap font-bold">{L.pasos.ejemploGrande.monto}</span>
                        <span className="text-right text-xs font-semibold text-espera-700">{L.pasos.ejemploGrande.label}</span>
                      </div>
                    </div>
                  )}
                </Reveal>
              ))}
            </ol>
            <p className="mt-10 flex items-center gap-3 font-display text-xl italic text-tinta-700">
              <IconLock size={22} className="shrink-0 text-calma-700" />
              {L.pasos.nota}
            </p>
          </div>
        </section>

        {/* ---------------- HISTORIA DE CAMILA ---------------- */}
        <section id="camila" aria-labelledby="camila-title" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.3fr] md:py-24">
            <div className="md:sticky md:top-24 md:self-start">
              <Kicker>{L.camila.kicker}</Kicker>
              <SectionTitle id="camila-title">{L.camila.titulo}</SectionTitle>
              <div className="mt-6 flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-espera-100 font-display text-2xl font-semibold text-espera-700"
                >
                  C
                </span>
                <p className="text-lg text-tinta-700">{L.camila.intro}</p>
              </div>
              <p className="mt-4 text-xs text-tinta-500">{L.camila.nota}</p>
            </div>
            <div>
              <ol className="relative grid gap-6 border-l-2 border-dashed border-arena-200 pl-8">
                {L.camila.hitos.map((h, i) => {
                  const dot =
                    h.tono === "calma" ? "bg-calma-700" : h.tono === "espera" ? "bg-espera-400" : "bg-frenar-600";
                  return (
                    <Reveal as="li" key={h.hora} delay={i * 80} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[41px] top-1.5 h-4 w-4 rounded-full ring-4 ring-arena-50 ${dot}`}
                      />
                      <p className="num text-xs font-semibold uppercase tracking-[0.06em] text-tinta-500">
                        Sábado · {h.hora}
                      </p>
                      <h3 className="mt-1 text-xl font-semibold">{h.titulo}</h3>
                      <p className="mt-1 text-tinta-700">{h.cuerpo}</p>
                    </Reveal>
                  );
                })}
              </ol>
              <Reveal className="mt-10 flex items-start gap-3 rounded-lg border border-calma-100 bg-calma-50 p-5">
                <IconShield size={26} className="mt-0.5 shrink-0 text-calma-700" />
                <p className="text-lg font-semibold">{L.camila.cierre}</p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- PRESETS ---------------- */}
        <section id="presets" aria-labelledby="presets-title" className="scroll-mt-20 border-y border-arena-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="max-w-2xl">
              <Kicker>{L.presets.kicker}</Kicker>
              <SectionTitle id="presets-title">{L.presets.titulo}</SectionTitle>
            </div>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {PRESET_ORDER.map((id, i) => {
                const p = PRESETS[id];
                return (
                  <Reveal
                    as="li"
                    key={id}
                    delay={i * 120}
                    className={`relative flex flex-col rounded-lg p-6 ${
                      p.recomendado ? "border-2 border-calma-700 bg-calma-50 shadow-2" : "border border-arena-200 bg-arena-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold">{p.nombre}</h3>
                      <GrainsGlass granos={p.granos} />
                    </div>
                    {p.recomendado && <span className="chip chip-safe mt-2 self-start">{L.presets.recomendado}</span>}
                    <dl className="mt-5 grid gap-3">
                      <div>
                        <dt className="text-tinta-700">{L.presets.porDia}</dt>
                        <dd className="num text-2xl font-bold">hasta {formatUSDC(p.limiteDiario)} USDC/día</dd>
                      </div>
                      <div>
                        <dt className="text-tinta-700">{L.presets.espera}</dt>
                        <dd className="num text-2xl font-bold">{p.esperaHoras} h</dd>
                      </div>
                    </dl>
                    <p className="mt-5 flex items-center gap-2 border-t border-arena-200 pt-4 font-semibold text-calma-700">
                      <IconLock size={18} />
                      {L.presets.peor(formatUSDC(p.limiteDiario))}
                    </p>
                  </Reveal>
                );
              })}
            </ul>
            <p className="mt-8 max-w-3xl text-tinta-700">{L.presets.asimetria}</p>
            <p className="mt-2 text-xs font-semibold text-practica-700">{L.presets.practica}</p>
          </div>
        </section>

        {/* ---------------- QUÉ PUEDE / QUÉ NO ---------------- */}
        <section id="que-puede" aria-labelledby="limites-title" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="max-w-2xl">
              <Kicker>{L.limites.kicker}</Kicker>
              <SectionTitle id="limites-title">{L.limites.titulo}</SectionTitle>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <Reveal className="rounded-lg border border-calma-100 bg-white p-6 shadow-1">
                <h3 className="text-xl font-semibold text-calma-700">{L.limites.puedeTitulo}</h3>
                <ul className="mt-4 grid gap-3">
                  {L.limites.puede.map((s) => (
                    <li key={s} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-calma-100 text-calma-700">
                        <IconCheck size={15} strokeWidth={3} />
                      </span>
                      <span className="text-md">{s}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={120} className="rounded-lg border border-arena-200 bg-arena-100 p-6">
                <h3 className="text-xl font-semibold">{L.limites.noTitulo}</h3>
                <ul className="mt-4 grid gap-3">
                  {L.limites.no.map((s) => (
                    <li key={s} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-tinta-700">
                        <IconMinus size={15} strokeWidth={3} />
                      </span>
                      <span className="text-md text-tinta-900">{s}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- CONFIANZA ---------------- */}
        <section id="confianza" aria-labelledby="confianza-title" className="scroll-mt-20 bg-calma-800 text-arena-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-espera-300">{L.confianza.kicker}</p>
              <h2 id="confianza-title" className="font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[2.5rem]">
                {L.confianza.titulo}
              </h2>
            </div>
            <div className="mt-12 grid items-start gap-8 md:grid-cols-[1.2fr_1fr]">
              <ul className="grid gap-6">
                {L.confianza.items.map((it, i) => (
                  <Reveal as="li" key={it.titulo} delay={i * 120} className="flex gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-white/10 text-espera-300">
                      {i === 0 ? <IconCode /> : i === 1 ? <IconBook /> : <IconReceipt />}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold">{it.titulo}</h3>
                      <p className="mt-1 text-arena-100/90">{it.cuerpo}</p>
                      {"link" in it && (
                        <a
                          href={REPO_URL}
                          className="mt-1 inline-flex min-h-touch items-center gap-1.5 font-semibold text-white underline underline-offset-[3px]"
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {it.link}
                          <IconExternal size={16} />
                          <span className="sr-only">(se abre en otra pestaña)</span>
                        </a>
                      )}
                    </div>
                  </Reveal>
                ))}
              </ul>
              <Reveal delay={200}>
                <div className="mx-auto max-w-sm -rotate-1 overflow-hidden rounded-t-lg bg-white text-tinta-900 shadow-3">
                  <p className="bg-practica-100 px-4 py-2 text-center text-xs font-semibold text-practica-700">
                    {L.confianza.recibo.sello}
                  </p>
                  <div className="grid justify-items-center gap-2 px-6 pb-4 pt-6 text-center">
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-calma-700 text-white">
                      <IconCheck size={34} strokeWidth={2.6} />
                    </span>
                    <p className="font-display text-2xl font-semibold">{L.confianza.recibo.titulo}</p>
                    <p className="num text-3xl font-bold">{L.confianza.recibo.monto}</p>
                  </div>
                  <dl className="mx-6 grid gap-2 border-t border-dashed border-arena-200 py-4">
                    {L.confianza.recibo.filas.map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4">
                        <dt className="text-tinta-700">{k}</dt>
                        <dd className="num text-right font-semibold">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="pb-4 text-center text-xs text-tinta-500">{L.confianza.recibo.nota}</p>
                </div>
                <div className="receipt-edge mx-auto max-w-sm -rotate-1" aria-hidden="true" />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------- PREGUNTAS ---------------- */}
        <section id="preguntas" aria-labelledby="faq-title" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.6fr] md:py-24">
            <div>
              <Kicker>{L.faq.kicker}</Kicker>
              <SectionTitle id="faq-title">{L.faq.titulo}</SectionTitle>
            </div>
            <div className="divide-y divide-arena-200 rounded-lg border border-arena-200 bg-white">
              {L.faq.items.map((f) => (
                <details key={f.q} className="group px-5">
                  <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span
                      aria-hidden="true"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-arena-100 text-calma-700 transition-transform duration-base group-open:rotate-45"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </summary>
                  <p className="pb-5 text-md text-tinta-700">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- MODO PRÁCTICA ---------------- */}
        <section id="modo-practica" aria-labelledby="practica-title" className="scroll-mt-20 px-4 sm:px-6">
          <div className="mx-auto max-w-6xl rounded-xl bg-practica-100 p-6 text-practica-700 sm:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <p className="chip bg-white text-practica-700">
                  <span className="chip-dot" aria-hidden="true" />
                  Modo práctica
                </p>
                <h2 id="practica-title" className="mt-3 text-2xl font-semibold">
                  {L.practica.titulo}
                </h2>
                <p className="mt-2 text-md">{L.practica.cuerpo}</p>
              </div>
              <ul className="grid gap-2 md:min-w-[280px]">
                {L.practica.puntos.map((p) => (
                  <li key={p} className="flex items-center gap-2 rounded-md bg-white/70 px-3 py-2 font-semibold">
                    <IconInfo16 />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------------- CTA FINAL ---------------- */}
        <section aria-labelledby="final-title" className="px-4 py-16 sm:px-6 md:py-24">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-xl bg-calma-700 px-6 py-14 text-center text-arena-50 sm:px-12">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 opacity-10 sm:-bottom-16 sm:-right-10">
              <Hourglass size={260} duration={10} />
            </div>
            <div className="relative mx-auto max-w-2xl">
              <span className="text-arena-50">
                <AwantaLogo size={40} mono />
              </span>
              <h2 id="final-title" className="mt-6 font-display text-[2rem] font-semibold leading-[1.1] sm:text-[2.75rem]">
                {L.final.titulo}
              </h2>
              <p className="mt-4 text-lg text-arena-100">{L.final.sub}</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/app?probar=1" className="btn bg-arena-50 text-calma-800 hover:bg-white sm:w-auto sm:px-8">
                  {L.ctaProbar}
                </Link>
                <Link
                  href="/app/crear"
                  className="btn border-[1.5px] border-arena-50/70 text-arena-50 hover:bg-white/10 sm:w-auto sm:px-8"
                >
                  {L.ctaCrear}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-arena-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-tinta-700 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <AwantaLogo size={28} />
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
    </>
  );
}

function IconInfo16() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5v.5" />
    </svg>
  );
}
