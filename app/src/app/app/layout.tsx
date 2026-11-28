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

// Raíz propia de la app (/app/...): las mismas URL en los dos idiomas (el bot de Telegram, el
// manifest PWA y los recibos compartidos no cambian). El idioma lo decide la proxy (cookie
// `awanta-lang` > Accept-Language) y llega en una cabecera: el HTML sale ya en su idioma, sin
// parpadeo. Por eso la app se renderiza por pedido; la landing sí es estática ([lang]).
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

// App a pantalla completa: la barra inferior respeta la zona segura (viewport-fit=cover).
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
