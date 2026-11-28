import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app-shell";
import { VaultProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Mi baúl",
  description: "Tu baúl de Awanta en Modo práctica: dinero de prueba, simulado en tu navegador.",
  robots: { index: false, follow: false },
};

// Solo la app: ocupa toda la pantalla del celular (la barra inferior respeta la zona segura).
export const viewport: Viewport = {
  themeColor: "#F6F5F1",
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
