import { OG_SIZE, renderOg } from "@/components/og-image";
import { landingDict } from "@/i18n/landing";

// Imagen para compartir de la app (/app/...): la misma de la landing. La app usa las mismas URL
// en los dos idiomas y una imagen estática no puede variar por visitante: va en español (idioma
// por defecto de las URL sin prefijo). La landing tiene la suya por idioma en [lang].
export const alt = landingDict("es").site.ogAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg("es");
}
