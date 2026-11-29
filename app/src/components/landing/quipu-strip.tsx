import type { LandingDict } from "@/i18n/landing";

/** A small wink: a strip with a cord and three knots, and one sentence. */
export function QuipuStrip({ t }: { t: LandingDict }) {
  const q = t.quipu;
  return (
    <aside className="m-quipu" aria-label={q.etiqueta}>
      <svg className="m-quipu__cord" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <path d="M-10 164 C 300 150, 560 176, 760 162 S 1180 150, 1450 166" stroke="currentColor" strokeWidth="2.5" fill="none" />
        {[
          [250, 158, 22],
          [610, 166, 34],
          [700, 163, 18],
          [1190, 157, 28],
        ].map(([x, y, len]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d={`M0 0 V ${len + 12}`} stroke="currentColor" strokeWidth="2" />
            <circle cy={len * 0.6} r="6.5" fill="none" stroke="currentColor" strokeWidth="3" />
          </g>
        ))}
      </svg>
      <div className="m-wrap m-quipu__in" data-reveal>
        <p className="m-quipu__t">{q.titulo}</p>
        <p className="m-quipu__s">{q.texto}</p>
      </div>
    </aside>
  );
}
