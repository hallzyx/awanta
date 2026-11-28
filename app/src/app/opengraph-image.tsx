import { ImageResponse } from "next/og";

// Imagen para compartir · identidad «La Tapa»: crema, la ventana-baúl lúcuma con el peor caso
// dentro y el titular. Reconocible en miniatura de WhatsApp sin leer el nombre.
export const alt = "Awanta: tu plata, con tapa. Lo grande aguanta y tú decides si sale.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CAFE = "#2A1C14";
const LUCUMA = "#F2A65A";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FBF4EA",
          padding: "56px 64px 0 72px",
          color: CAFE,
          fontFamily: "serif",
          gap: 56,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingBottom: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="72" height="72" viewBox="0 0 64 64">
              <path d="M6 58V30a26 26 0 0 1 52 0v28z" fill={CAFE} />
              <rect x="6" y="33" width="52" height="5" fill={LUCUMA} />
              <path d="M26 30h12v12a6 6 0 0 1-12 0z" fill={CAFE} stroke={LUCUMA} strokeWidth="3" />
            </svg>
            <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1 }}>awanta</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", gap: 18 }}>
            <span style={{ fontSize: 92, lineHeight: 1, letterSpacing: -3, fontWeight: 800 }}>Tu plata, con tapa.</span>
            <span style={{ fontSize: 34, lineHeight: 1.3, fontFamily: "sans-serif", color: "#4A372B" }}>
              Lo grande aguanta 24 h. Si no fuiste tú, lo frenas.
            </span>
            <span
              style={{
                display: "flex",
                alignSelf: "flex-start",
                marginTop: 8,
                fontSize: 24,
                fontWeight: 700,
                fontFamily: "sans-serif",
                color: "#1E5A8A",
                background: "repeating-linear-gradient(-45deg, #E3EEF6 0 8px, #FFFFFF 8px 16px)",
                border: "2px solid #1E5A8A",
                padding: "8px 16px",
                borderRadius: 999,
              }}
            >
              Modo práctica · dinero de prueba
            </span>
          </div>
        </div>
        <div
          style={{
            width: 420,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: LUCUMA,
            borderRadius: "210px 210px 0 0",
            padding: "120px 36px 0",
            textAlign: "center",
            position: "relative",
          }}
        >
          <span style={{ fontSize: 26, fontFamily: "sans-serif", fontWeight: 700 }}>Hoy arriesgas como máx.</span>
          <span style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>30 USDC</span>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 20, background: CAFE, display: "flex" }} />
          <div
            style={{
              position: "absolute",
              left: 182,
              top: 364,
              width: 56,
              height: 52,
              background: CAFE,
              borderRadius: "12px 12px 28px 28px",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    size,
  );
}
