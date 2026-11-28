import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { bricolage, inter } from "@/components/landing/fonts";
import { isLang, LOCALE_INFO, LOCALES } from "@/i18n/config";
import { landingDict } from "@/i18n/landing";
import "../globals.css";

// Raíz de las páginas públicas (landing y 404) en los dos idiomas: /es (servida en «/» por la
// proxy) y /en. Estáticas: se generan las dos en el build. La app (/app) tiene su propia raíz
// (src/app/app/layout.tsx) porque usa las mismas URL en ambos idiomas.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = landingDict(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.site.title, template: "%s · Awanta" },
    description: t.site.description,
    applicationName: "Awanta",
    manifest: lang === "en" ? "/manifest-en.webmanifest" : "/manifest.webmanifest",
    authors: [{ name: "Awanta contributors" }],
    appleWebApp: { capable: true, title: "Awanta", statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#1E3CFF",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = landingDict(lang);
  return (
    <html lang={LOCALE_INFO[lang].html} className={`${bricolage.variable} ${inter.variable}`}>
      <body>
        <a href="#contenido" className="skip-link">
          {t.site.saltar}
        </a>
        {children}
      </body>
    </html>
  );
}
