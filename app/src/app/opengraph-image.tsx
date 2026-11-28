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
          background: "#FAF6EF",
          padding: "72px 80px",
          color: "#1C2826",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="88" height="88" viewBox="0 0 64 64">
            <path d="M10 28V24C10 15 19.5 10 32 10S54 15 54 24V28Z" fill="#1F5C55" />
            <rect x="10" y="31" width="44" height="23" rx="5" fill="#1F5C55" />
            <rect x="24.5" y="22" width="15" height="20" rx="4.5" fill="#FAF6EF" />
            <path d="M28.5 25.5h7L32 31.5Z" fill="#1F5C55" opacity=".35" />
            <path d="M32 32.5l3.5 6h-7Z" fill="#D9A03F" />
          </svg>
          <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: -1 }}>awanta</span>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 26,
              fontFamily: "sans-serif",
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
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ fontSize: 84, lineHeight: 1.05, letterSpacing: -2 }}>Tu plata, con freno de mano.</span>
          <span style={{ fontSize: 36, color: "#3D4A47", fontFamily: "sans-serif", lineHeight: 1.3 }}>
            Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen.
          </span>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 26, fontFamily: "sans-serif", color: "#1F5C55" }}>
          <span>Dólares digitales (USDC) en Solana</span>
          <span>·</span>
          <span>Código abierto</span>
        </div>
      </div>
    ),
    size,
  );
}
