import { notFound } from "next/navigation";

// Cualquier ruta pública que no existe (la proxy la trae a /es/… o /en/…): 404 en su idioma.
export default function CatchAll() {
  notFound();
}
