import type { Metadata } from "next";
import { VaultProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Mi baúl",
  description: "Tu baúl de Awanta en Modo práctica: dinero de prueba, simulado en tu navegador.",
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <div className="mx-auto flex min-h-dvh w-full max-w-content flex-col px-4">{children}</div>
    </VaultProvider>
  );
}
