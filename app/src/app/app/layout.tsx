import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app/shell";
import { bricolage, inter } from "@/components/landing/fonts";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/config";
import { appDict } from "@/i18n/app";
import { getLang } from "@/i18n/server";
import { VaultProvider } from "@/lib/store";
import "../globals.css";
import "@/styles/mano-tokens.css";
import "@/styles/app.css";

// Root layout for /app. The URL does not change with the language, so Telegram links, the
// PWA manifest, and shared receipts stay stable. The proxy decides the language (cookie
// `awanta-lang`, then Accept-Language) and passes it in a header, so the HTML is already
// in that language. The app is rendered per request. The landing under [lang] is static.
export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = appDict(lang).meta;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: t.titulo, template: "%s · Awanta" },
    description: t.descripcion,
    applicationName: "Awanta",
    manifest: lang === "en" ? "/manifest-en.webmanifest" : "/manifest.webmanifest",
    appleWebApp: { capable: true, title: "Awanta", statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false },
    robots: { index: false, follow: false },
  };
}

// Full-screen app. The bottom tab bar sits inside the safe area (viewport-fit=cover).
export const viewport: Viewport = {
  themeColor: [{ color: "#1E3CFF" }],
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={LOCALE_INFO[lang].html} className={`${bricolage.variable} ${inter.variable}`}>
      <body>
        <a href="#contenido" className="skip-link">
          {appDict(lang).comun.saltar}
        </a>
        <I18nProvider lang={lang}>
          <VaultProvider>
            <AppShell>{children}</AppShell>
          </VaultProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
