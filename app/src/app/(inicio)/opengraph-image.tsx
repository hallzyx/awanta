import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/copy/landing-mano";

// Imagen para compartir · La Mano: azul eléctrico, la palma blanca protagonista y el titular.
// Se genera en el build (estática). Fuentes OFL locales (Bricolage Grotesque e Inter, .woff).
export const alt = SITE.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const AZUL = "#1E3CFF";
const NUBE = "#F4F6FF";
const TINTA = "#0A0E33";
const LIMA = "#D8FF3C";

function Palm({ w, color }: { w: number; color: string }) {
  return (
    <svg width={w} height={(w * 118) / 106} viewBox="-6 0 106 118">
      <rect x="22.5" y="14" width="15" height="52" rx="7.5" fill={color} />
      <rect x="40.5" y="4" width="15" height="62" rx="7.5" fill={color} />
      <rect x="58.5" y="10" width="15" height="56" rx="7.5" fill={color} />
      <rect x="76.25" y="26" width="13.5" height="44" rx="6.75" fill={color} />
      <rect x="22.5" y="46" width="68" height="70" rx="28" fill={color} />
      {/* Pulgar como cápsula en un path (Satori no aplica rx con rotate) */}
      <path d="M0.23 69.8 L25.3 99.67 A7.5 7.5 0 0 0 36.79 90.03 L11.72 60.16 A7.5 7.5 0 0 0 0.23 69.8 Z" fill={color} />
    </svg>
  );
}

export default async function OpengraphImage() {
  const dir = path.join(process.cwd(), "src/app/(inicio)/_fonts");
  const [brico, inter5, inter7] = await Promise.all([
    readFile(path.join(dir, "bricolage-grotesque-latin-800-normal.woff")),
    readFile(path.join(dir, "inter-latin-500-normal.woff")),
    readFile(path.join(dir, "inter-latin-700-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: AZUL,
          color: NUBE,
          fontFamily: "Inter",
          padding: "60px 72px",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Palm w={40} color={NUBE} />
            <span style={{ fontFamily: "Bricolage", fontSize: 46, letterSpacing: -2, lineHeight: 1 }}>awanta</span>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              marginTop: 44,
              fontFamily: "Bricolage",
              fontSize: 92,
              lineHeight: 0.92,
              letterSpacing: -4.5,
            }}
          >
            <span>Tu plata sabe decir&nbsp;</span>
            <span style={{ color: LIMA }}>«espérate».</span>
          </div>
          <span style={{ marginTop: 24, fontSize: 27, lineHeight: 1.35, color: "#DDE2FF", maxWidth: 700 }}>
            Lo pequeño sale al toque. Lo grande espera, y tú decides si sale.
          </span>
          <div style={{ display: "flex", marginTop: "auto" }}>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: LIMA,
                color: TINTA,
                fontWeight: 700,
                fontSize: 22,
                padding: "10px 18px",
                borderRadius: 999,
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: 999, background: TINTA }} />
              Modo práctica · plata de prueba
            </span>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 70,
            top: 118,
            display: "flex",
            transform: "rotate(8deg)",
          }}
        >
          <Palm w={330} color="#FFFFFF" />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: brico, weight: 800, style: "normal" },
        { name: "Inter", data: inter5, weight: 500, style: "normal" },
        { name: "Inter", data: inter7, weight: 700, style: "normal" },
      ],
    },
  );
}
