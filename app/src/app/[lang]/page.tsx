import type { Metadata } from "next";
import { DemoSection } from "@/components/landing/demo-section";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { bricolage, inter } from "@/components/landing/fonts";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PracticeBand } from "@/components/landing/practice-band";
import { QuipuStrip } from "@/components/landing/quipu-strip";
import { RevealObserver } from "@/components/landing/reveal-observer";
import { RulesSection } from "@/components/landing/rules-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteNav } from "@/components/landing/site-nav";
import { TrustSection } from "@/components/landing/trust-section";
import { isLang, landingPath, LOCALE_INFO, switchHref, type Lang } from "@/i18n/config";
import { landingDict, REPO_URL } from "@/i18n/landing";
import "@/styles/mano-tokens.css";
import "@/styles/mano.css";

// Landing con la identidad «La Mano» (docs/design/propuestas/10-landing.md), en español (/) e
// inglés (/en): docs/design/propuestas/12-i18n.md. Tokens compartidos con /app en
// src/styles/mano-tokens.css; estilos de la landing en mano.css.

type Props = { params: Promise<{ lang: string }> };

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** hreflang: español en «/», inglés en «/en»; «/» negocia el idioma (x-default). */
const LANDING_ALTERNATES = { es: "/", en: "/en", "x-default": "/" } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = landingDict(lang);
  const other: Lang = lang === "es" ? "en" : "es";
  return {
    title: { absolute: t.site.title },
    description: t.site.description,
    alternates: { canonical: landingPath(lang), languages: LANDING_ALTERNATES },
    openGraph: {
      type: "website",
      locale: LOCALE_INFO[lang].og,
      alternateLocale: [LOCALE_INFO[other].og],
      url: landingPath(lang),
      siteName: t.site.name,
      title: t.site.title,
      description: t.site.description,
    },
    twitter: {
      card: "summary_large_image",
      title: t.site.title,
      description: t.site.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function Home({ params }: Props) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : "es";
  const t = landingDict(lang);
  const inLanguage = LOCALE_INFO[lang].html;
  const url = `${siteUrl}${landingPath(lang)}`;
  // Desde la landing en inglés, la app abre en inglés aunque el navegador esté en español.
  const appHref = lang === "en" ? "/app?lang=en" : "/app";
  const langHrefs = { es: switchHref("es", "/"), en: switchHref("en", "/") };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#web`,
        url: `${siteUrl}/`,
        name: t.site.name,
        inLanguage: ["es-PE", "en-US"],
        description: t.site.description,
      },
      {
        "@type": "SoftwareApplication",
        name: t.site.name,
        url,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        inLanguage,
        isAccessibleForFree: true,
        description: t.site.description,
        license: "https://opensource.org/licenses/MIT",
        codeRepository: REPO_URL,
      },
      {
        "@type": "FAQPage",
        url,
        inLanguage,
        mainEntity: t.faq.items.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div id="inicio" className={`mano ${bricolage.variable} ${inter.variable}`}>
      <script
        type="application/ld+json"
        // Contenido estático propio (sin datos de usuario).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PracticeBand t={t} />
      <SiteNav t={t} lang={lang} appHref={appHref} langHrefs={langHrefs} />
      <main id="contenido" tabIndex={-1}>
        <Hero t={t} appHref={appHref} />
        <HowItWorks t={t} />
        <DemoSection t={t} />
        <RulesSection t={t} />
        <TrustSection t={t} />
        <QuipuStrip t={t} />
        <Faq t={t} />
        <FinalCta t={t} appHref={appHref} />
      </main>
      <SiteFooter t={t} lang={lang} appHref={appHref} langHrefs={langHrefs} />
      <RevealObserver />
    </div>
  );
}
