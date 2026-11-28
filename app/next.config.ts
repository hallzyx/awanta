import path from "node:path";
import type { NextConfig } from "next";

// La app vive en /app dentro del monorepo: fijamos la raíz para que el build
// standalone no tome el package-lock.json de la raíz del repo.
const root = path.resolve(__dirname);

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: root,
  turbopack: { root },
  poweredByHeader: false,
  reactStrictMode: true,
  // App móvil (docs/design/redesign/05-app-movil.md): el Panel (P3) pasó a ser la pestaña Inicio.
  // Los enlaces viejos siguen funcionando. /app/retiro y /app/recibo/[id] no cambian de ruta
  // (el bot de Telegram abre /app/retiro?vault=…).
  async redirects() {
    return [{ source: "/app/panel", destination: "/app/inicio", permanent: false }];
  },
};

export default nextConfig;
