import type { Config } from "tailwindcss";

// Tokens: docs/design/02-tokens.md §8 + rediseño v2 (fuente de verdad: src/styles/tokens.css)
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        arena: { 50: "#FAF6EF", 100: "#F3ECDF", 200: "#E2D9C8", 400: "#8E8676" },
        tinta: { 500: "#5E6966", 600: "#4C5250", 700: "#3D4A47", 900: "#111413" },
        // Rediseño v2 (docs/design/redesign/01-recommendation.md)
        cielo: { DEFAULT: "#DCDDD9", 2: "#CDCFCA" },
        papel: "#F6F5F1",
        recibo: { bg: "#FFFDF7", raya: "#B9B6AE", gris: "#4F5452" },
        calma: { 50: "#EEF6F3", 100: "#DDEDE8", 700: "#1F5C55", 800: "#174640" },
        noche: { DEFAULT: "#111413", 2: "#1D2120", borde: "#343A38", txt2: "#C9CDC8" },
        arena25: "#FBF8F2",
        espera: { 100: "#F7EBD3", 300: "#F2C46B", 400: "#D9A03F", 700: "#8A5A10", txt: "#704708" },
        frenar: { 50: "#F8E9E6", 100: "#F0D3CE", 600: "#A3443A", 700: "#86352D" },
        practica: { 100: "#E6ECF5", 700: "#2F4C7A" },
        bg: "var(--bg)",
        surface: "var(--surface)",
        primary: { DEFAULT: "var(--primary)", hover: "var(--primary-hover)" },
        stop: { DEFAULT: "var(--stop)", hover: "var(--stop-hover)", bg: "var(--stop-bg)", text: "var(--stop-text)" },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        recibo: ["var(--font-recibo)"],
        ui: ["var(--font-ui)", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["var(--text-xs)", { lineHeight: "1.4" }],
        sm: ["var(--text-sm)", { lineHeight: "1.5" }],
        base: ["var(--text-sm)", { lineHeight: "1.5" }],
        md: ["var(--text-md)", { lineHeight: "1.5" }],
        lg: ["var(--text-lg)", { lineHeight: "1.4" }],
        xl: ["var(--text-xl)", { lineHeight: "1.3" }],
        "2xl": ["var(--text-2xl)", { lineHeight: "1.15" }],
        "3xl": ["var(--text-3xl)", { lineHeight: "1.1" }],
        "4xl": ["var(--text-4xl)", { lineHeight: "1.05" }],
        "5xl": ["clamp(2.5rem, 6vw + 1rem, 4.5rem)", { lineHeight: "1.04" }],
        "display-xl": ["var(--display-xl)", { lineHeight: "0.98" }],
        "display-xxl": ["var(--display-xxl)", { lineHeight: "0.86" }],
      },
      borderRadius: { sm: "8px", md: "12px", lg: "16px", xl: "24px", pill: "999px", card: "24px", "card-sm": "20px" },
      boxShadow: {
        soft: "var(--shadow-soft)",
        lift: "var(--shadow-lift)",
        1: "var(--shadow-1)",
        2: "var(--shadow-2)",
        3: "var(--shadow-3)",
        focus: "var(--ring-focus)",
      },
      minHeight: { touch: "var(--touch-min)", btn: "var(--btn-h)", hold: "60px" },
      minWidth: { touch: "var(--touch-min)" },
      maxWidth: { content: "var(--content-max)" },
      transitionDuration: { fast: "120ms", base: "200ms", slow: "320ms", calm: "600ms" },
      transitionTimingFunction: { out: "cubic-bezier(.2,.8,.2,1)", "in-out": "cubic-bezier(.45,0,.25,1)" },
      keyframes: {
        breathe: { "0%,100%": { transform: "scale(.82)" }, "50%": { transform: "scale(1)" } },
        pop: { from: { transform: "scale(.6)", opacity: "0" }, to: { transform: "scale(1)", opacity: "1" } },
        rise: { from: { transform: "translateY(8px)", opacity: "0" }, to: { transform: "none", opacity: "1" } },
        flip: { "0%,80%": { transform: "rotate(0)" }, "95%,100%": { transform: "rotate(180deg)" } },
      },
      animation: {
        breathe: "breathe 4s cubic-bezier(.45,0,.25,1) infinite",
        pop: "pop 600ms cubic-bezier(.2,.8,.2,1) both",
        rise: "rise 320ms cubic-bezier(.2,.8,.2,1) both",
        flip: "flip 6s cubic-bezier(.2,.8,.2,1) infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
