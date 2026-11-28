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
};

export default nextConfig;
