import { headers } from "next/headers";
import { DEFAULT_LANG, isLang, LANG_HEADER, type Lang } from "./config";

/** Idioma ya decidido por la proxy (cookie > Accept-Language > español). */
export async function getLang(): Promise<Lang> {
  const h = await headers();
  const v = h.get(LANG_HEADER);
  return isLang(v) ? v : DEFAULT_LANG;
}
