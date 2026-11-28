import { NotFoundView } from "@/components/not-found-view";
import { getLang } from "@/i18n/server";

export default async function NotFound() {
  return <NotFoundView lang={await getLang()} />;
}
