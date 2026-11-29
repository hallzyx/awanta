// Remounts on each navigation: a short entrance transition between screens.
// (no animation when prefers-reduced-motion is set; see app.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="ma-enter">{children}</div>;
}
