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
  // Rutas viejas (en español y de la identidad anterior) siguen abriendo la pantalla nueva.
  // El bot de Telegram ahora arma /app/withdrawal; los mensajes ya enviados siguen en /app/retiro.
  async redirects() {
    return [
      { source: "/app/panel", destination: "/app/home", permanent: false },
      { source: "/app/inicio", destination: "/app/home", permanent: false },
      { source: "/app/movimientos", destination: "/app/activity", permanent: false },
      { source: "/app/reglas", destination: "/app/rules", permanent: false },
      { source: "/app/seguridad", destination: "/app/rules", permanent: false },
      { source: "/app/mas/limites", destination: "/app/rules", permanent: false },
      { source: "/app/cuenta", destination: "/app/account", permanent: false },
      { source: "/app/mas", destination: "/app/account", permanent: false },
      { source: "/app/guardar", destination: "/app/add", permanent: false },
      { source: "/app/recibir", destination: "/app/add", permanent: false },
      { source: "/app/sacar", destination: "/app/withdraw", permanent: false },
      { source: "/app/salvar", destination: "/app/safety", permanent: false },
      { source: "/app/ayuda", destination: "/app/help", permanent: false },
      { source: "/app/mas/ayuda", destination: "/app/help", permanent: false },
      { source: "/app/crear", destination: "/app/create", permanent: false },
      { source: "/app/retiro", destination: "/app/withdrawal", permanent: false },
      { source: "/app/recibo/:id", destination: "/app/receipt/:id", permanent: false },
      { source: "/app/soles", destination: "/app/cash-out", permanent: false },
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
