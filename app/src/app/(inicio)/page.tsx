import type { Metadata, Viewport } from "next";
import { mano, REPO_URL, SITE } from "@/copy/landing-mano";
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
import "@/styles/mano-tokens.css";
import "@/styles/mano.css";

// Landing con la identidad «La Mano» (docs/design/propuestas/10-landing.md).
// Tokens compartidos con /app en src/styles/mano-tokens.css; estilos de la landing en mano.css.

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1E3CFF",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#web`,
      url: `${siteUrl}/`,
      name: SITE.name,
      inLanguage: "es-PE",
      description: SITE.description,
    },
    {
      "@type": "SoftwareApplication",
      name: SITE.name,
      url: `${siteUrl}/`,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: "es-PE",
      isAccessibleForFree: true,
      description: SITE.description,
      license: "https://opensource.org/licenses/MIT",
      codeRepository: REPO_URL,
    },
    {
      "@type": "FAQPage",
      mainEntity: mano.faq.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <div id="inicio" className={`mano ${bricolage.variable} ${inter.variable}`}>
      <script
        type="application/ld+json"
        // Contenido estático propio (sin datos de usuario).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PracticeBand />
      <SiteNav />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <HowItWorks />
        <DemoSection />
        <RulesSection />
        <TrustSection />
        <QuipuStrip />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <RevealObserver />
    </div>
  );
}
