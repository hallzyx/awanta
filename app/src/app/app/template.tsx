// Se vuelve a montar en cada navegación: transición breve de entrada entre pantallas
// (sin animación con prefers-reduced-motion, ver app.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="ma-enter">{children}</div>;
}
