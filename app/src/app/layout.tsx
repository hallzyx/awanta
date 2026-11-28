import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";

const ui = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});
const display = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description =
  "Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen. Un baúl de dólares digitales (USDC) en Solana. Hoy en Modo práctica, con dinero de prueba.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Awanta: tu plata, con freno de mano",
    template: "%s · Awanta",
  },
  description,
  applicationName: "Awanta",
  keywords: ["Awanta", "USDC", "Solana", "dólares digitales", "baúl", "espera de seguridad", "Perú", "Lima"],
  authors: [{ name: "Equipo Awanta" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: "/",
    siteName: "Awanta",
    title: "Awanta: tu plata, con freno de mano",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Awanta: tu plata, con freno de mano",
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FAF6EF",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className={`${ui.variable} ${display.variable}`}>
      <body className="bg-arena-50 font-ui text-tinta-900 antialiased">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-md bg-calma-700 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
