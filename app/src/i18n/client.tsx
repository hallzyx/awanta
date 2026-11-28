"use client";

import { createContext, useContext } from "react";
import { formatDia, formatEspera, formatFechaCorta, formatFechaHora, formatHora, formatSalida } from "@/lib/format";
import { appDict, type AppDict } from "./app";
import { DEFAULT_LANG, LOCALE_INFO, type Lang } from "./config";

const LangCtx = createContext<Lang>(DEFAULT_LANG);

/** Idioma de esta pantalla. Lo fija el layout (servidor) para que no haya parpadeo. */
export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangCtx.Provider value={lang}>{children}</LangCtx.Provider>;
}

export function useLang(): Lang {
  return useContext(LangCtx);
}

export function useAppDict(): AppDict {
  return appDict(useLang());
}

/** Fechas y esperas en el idioma de la pantalla. */
export function useFmt() {
  const lang = useLang();
  const locale = LOCALE_INFO[lang].intl;
  return {
    lang,
    locale,
    hora: (d: Date) => formatHora(d, locale),
    salida: (d: Date) => formatSalida(d, locale),
    fechaHora: (d: Date) => formatFechaHora(d, locale),
    fechaCorta: (d: Date) => formatFechaCorta(d, locale),
    dia: (d: Date, now?: Date) => formatDia(d, now, locale),
    espera: (s: number) => formatEspera(s, lang),
  };
}
