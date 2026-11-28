import { Bricolage_Grotesque, Inter } from "next/font/google";

// Tipografías de La Mano para toda la web (landing y app). Se aplican en src/app/layout.tsx.
// Variables, subset latin, display swap y fallback ajustado por next/font: sin CLS.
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
