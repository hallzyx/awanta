import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app/shell";
import { VaultProvider } from "@/lib/store";
import "@/styles/mano-tokens.css";
import "@/styles/app.css";

export const metadata: Metadata = {
  title: { default: "Mi baúl", template: "%s · Awanta" },
  description: "Tu baúl de Awanta en Modo práctica: plata de prueba en devnet.",
  robots: { index: false, follow: false },
};

// App a pantalla completa: la barra inferior respeta la zona segura (viewport-fit=cover).
export const viewport: Viewport = {
  themeColor: [{ color: "#1E3CFF" }],
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <AppShell>{children}</AppShell>
    </VaultProvider>
  );
}
