import { renderOg, OG_SIZE } from "@/components/og-image";
import { isLang } from "@/i18n/config";
import { landingDict } from "@/i18n/landing";

// Imagen para compartir de la landing, una por idioma (/es y /en, estáticas).
export async function generateImageMetadata({ params }: { params: Promise<{ lang: string }> | { lang: string } }) {
  const p = await params;
  const lang = isLang(p.lang) ? p.lang : "es";
  return [{ id: "og", alt: landingDict(lang).site.ogAlt, size: OG_SIZE, contentType: "image/png" }];
}

export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return renderOg(isLang(lang) ? lang : "es");
}
