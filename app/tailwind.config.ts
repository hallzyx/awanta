import type { Config } from "tailwindcss";

// Tokens de La Mano (fuente de verdad: src/styles/mano-tokens.css). La app usa sobre todo las
// clases `.ma-*` de src/styles/app.css; Tailwind queda para ajustes de maquetación.
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        azul: { DEFAULT: "#1E3CFF", hondo: "#1730E0" },
        nube: "#F4F6FF",
        tinta: { DEFAULT: "#0A0E33", 2: "#3A4070", 3: "#5A6090" },
        lima: "#D8FF3C",
        velo: { DEFAULT: "#E9ECFF", 2: "#E3E7FF" },
        linea: { DEFAULT: "#DCE0F5", 2: "#C3C9EE" },
      },
      fontFamily: {
        brand: ["var(--m-font-brand)", "Arial Black", "system-ui", "sans-serif"],
        ui: ["var(--m-font-ui)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
