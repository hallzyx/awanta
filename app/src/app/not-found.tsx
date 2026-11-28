import Link from "next/link";
import { AwantaSymbol } from "@/components/brand";

export default function NotFound() {
  return (
    <main id="contenido" className="mx-auto grid min-h-dvh max-w-content content-center justify-items-center gap-4 px-4 text-center">
      <AwantaSymbol size={72} />
      <h1 className="font-display text-2xl font-semibold">Esta página no existe.</h1>
      <p className="text-tinta-700">Tu plata no se movió. Vuelve al inicio para seguir.</p>
      <Link href="/" className="btn btn-primary">
        Ir al inicio
      </Link>
    </main>
  );
}
