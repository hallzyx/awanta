import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";
import "./globals.css";

// Identidad «La Tapa» (docs/design/identity/01-activos-distintivos.md §2.3)
// Interfaz: Atkinson Hyperlegible (Braille Institute): legible para Don Julio; 0 con barra en montos y códigos.
const ui = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
  // Sin preload global: la landing (/) usa La Mano y no debe descargar estas fuentes.
  // /app las sigue cargando desde su CSS (@font-face) con el mismo swap.
  preload: false,
});
// Titulares y montos: Fraunces variable con SOFT 100 (letrero pintado, cálido) y WONK en la landing.
const display = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description =
  "Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen. Un baúl de dólares digitales (USDC) en Solana. Hoy en Modo práctica, con dinero de prueba.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Awanta: tu plata, con tapa",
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
    title: "Awanta: tu plata, con tapa",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Awanta: tu plata, con tapa",
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#FBF4EA",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className={`${ui.variable} ${display.variable}`}>
      <body className="bg-bg font-ui text-tinta-900 antialiased">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-md bg-tinta-900 px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
