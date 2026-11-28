import type { Metadata, Viewport } from "next";
import { bricolage, inter } from "@/components/landing/fonts";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description =
  "Tu baúl de dólares digitales (USDC): lo pequeño sale al toque, lo grande espera unas horas y tú decides si sale. Prototipo en Modo práctica, con plata de prueba.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Awanta: tu plata sabe decir «espérate»",
    template: "%s · Awanta",
  },
  description,
  applicationName: "Awanta",
  manifest: "/manifest.webmanifest",
  authors: [{ name: "Equipo Awanta" }],
  appleWebApp: { capable: true, title: "Awanta", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1E3CFF",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className={`${bricolage.variable} ${inter.variable}`}>
      <body>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
