import { OG_SIZE, renderOg } from "@/components/og-image";
import { landingDict } from "@/i18n/landing";

// Share image for the app (/app/...). The app uses the same URLs in both languages, and a
// static image cannot vary per visitor, so this one is Spanish (the default of unprefixed URLs).
// The landing has its own image per language under [lang].
export const alt = landingDict("es").site.ogAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg("es");
}
