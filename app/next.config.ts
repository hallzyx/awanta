import path from "node:path";
import type { NextConfig } from "next";

// La app vive en /app dentro del monorepo: fijamos la raíz para que el build
// standalone no tome el package-lock.json de la raíz del repo.
const root = path.resolve(__dirname);

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: root,
  turbopack: { root },
  // Permite una segunda compilación (p. ej. el simulador para capturas) sin pisar la principal.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  reactStrictMode: true,
  // Rutas viejas de la app (identidad anterior): siguen funcionando. /app/retiro no cambia de ruta
  // (el bot de Telegram abre /app/retiro?vault=…).
  async redirects() {
    return [
      { source: "/app/panel", destination: "/app/inicio", permanent: false },
      { source: "/app/recibir", destination: "/app/guardar", permanent: false },
      { source: "/app/seguridad", destination: "/app/reglas", permanent: false },
      { source: "/app/mas", destination: "/app/cuenta", permanent: false },
      { source: "/app/mas/ayuda", destination: "/app/ayuda", permanent: false },
      { source: "/app/mas/limites", destination: "/app/reglas", permanent: false },
    ];
  },
  // El service worker nunca debe quedar en caché del navegador ni del CDN.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
