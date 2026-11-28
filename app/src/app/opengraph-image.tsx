import { ImageResponse } from "next/og";

export const alt = "Awanta: tu plata, con freno de mano. Los retiros grandes esperan y tú decides si salen.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#DCDDD9",
          padding: "56px 72px",
          color: "#111413",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="88" height="88" viewBox="0 0 64 64">
            <path d="M10 28V24C10 15 19.5 10 32 10S54 15 54 24V28Z" fill="#111413" />
            <rect x="10" y="31" width="44" height="23" rx="5" fill="#111413" />
            <rect x="24.5" y="22" width="15" height="20" rx="4.5" fill="#DCDDD9" />
            <path d="M28.5 25.5h7L32 31.5Z" fill="#111413" opacity=".35" />
            <path d="M32 32.5l3.5 6h-7Z" fill="#D9A03F" />
          </svg>
          <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1 }}>awanta</span>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 26,
              fontWeight: 700,
              color: "#2F4C7A",
              background: "#E6ECF5",
              padding: "10px 18px",
              borderRadius: 10,
            }}
          >
            Modo práctica
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* La palabra estirada: cada «a» es una hora de espera */}
          <div style={{ display: "flex", alignItems: "baseline", fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>
            <span style={{ fontSize: 150 }}>Awanta</span>
            {Array.from({ length: 12 }, (_, i) => {
              const t = i / 11;
              const c = [138, 90, 16].map((v, j) => Math.round(v + ([217, 160, 63][j] - v) * t));
              return (
                <span key={i} style={{ fontSize: 150 * 0.8 * (1 - 0.6 * t), color: `rgb(${c.join(",")})` }}>
                  a
                </span>
              );
            })}
            <span style={{ fontSize: 150 }}>.</span>
          </div>
          <span style={{ fontSize: 72, lineHeight: 1.05, letterSpacing: -2, fontWeight: 700 }}>Tu plata, con freno de mano.</span>
          <span style={{ fontSize: 32, color: "#3D4A47", lineHeight: 1.3 }}>
            Aguanta. Espérate un toque: los retiros grandes esperan y tú decides si salen.
          </span>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 26, color: "#3D4A47" }}>
          <span>Dólares digitales (USDC) en Solana</span>
          <span>·</span>
          <span>Código abierto</span>
        </div>
      </div>
    ),
    size,
  );
}
