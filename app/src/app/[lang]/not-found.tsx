import { lang } from "next/root-params";
import { NotFoundView } from "@/components/not-found-view";
import { isLang } from "@/i18n/config";

export default async function NotFound() {
  const l = await lang();
  return <NotFoundView lang={isLang(l) ? l : "es"} />;
}
