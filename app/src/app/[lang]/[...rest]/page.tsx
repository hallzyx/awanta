import { notFound } from "next/navigation";

// Any public route that does not exist (the proxy rewrites it to /es/… or /en/…): a 404 in that language.
export default function CatchAll() {
  notFound();
}
