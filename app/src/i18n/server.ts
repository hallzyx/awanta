import { headers } from "next/headers";
import { DEFAULT_LANG, isLang, LANG_HEADER, type Lang } from "./config";

/** Language already decided by the proxy (cookie, then Accept-Language, then Spanish). */
export async function getLang(): Promise<Lang> {
  const h = await headers();
  const v = h.get(LANG_HEADER);
  return isLang(v) ? v : DEFAULT_LANG;
}
