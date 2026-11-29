import { Bricolage_Grotesque, Inter } from "next/font/google";

// La Mano typefaces for the whole site (landing and app). Applied in src/app/layout.tsx.
// Variable fonts, latin subset, display swap, and a next/font-adjusted fallback: no layout shift.
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--m-font-brand",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--m-font-ui",
  display: "swap",
});
