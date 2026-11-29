import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  DEFAULT_LANG,
  isLang,
  landingPath,
  LANG_COOKIE,
  LANG_COOKIE_MAX_AGE,
  LANG_HEADER,
  LANG_PARAM,
  negotiate,
  type Lang,
} from "@/i18n/config";

function fromCookieOrHeader(req: NextRequest): Lang {
  const cookie = req.cookies.get(LANG_COOKIE)?.value;
  if (isLang(cookie)) return cookie;
  return negotiate(req.headers.get("accept-language")) ?? DEFAULT_LANG;
}

function withLang(req: NextRequest, lang: Lang) {
  const headers = new Headers(req.headers);
  headers.set(LANG_HEADER, lang);
  return headers;
}

/**
 * Spanish at "/" (rewritten internally to /es) and English at "/en". App routes (/app/...)
 * do not change with the language: the choice travels in the `x-awanta-lang` request header.
 * `?lang=` stores the cookie and redirects to the clean URL. With no cookie and no
 * Accept-Language, the URL decides and the language is Spanish.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.includes(".")) {
    return NextResponse.next();
  }

  const raw = req.nextUrl.searchParams.get(LANG_PARAM);
  const explicit: Lang | null = isLang(raw) ? raw : null;
  if (explicit) {
    const url = req.nextUrl.clone();
    url.searchParams.delete(LANG_PARAM);
    if (url.pathname === "/" || url.pathname === "/es" || url.pathname === "/en") url.pathname = landingPath(explicit);
    else if (url.pathname.startsWith("/es/")) url.pathname = url.pathname.slice(3) || "/";
    else if (url.pathname.startsWith("/en/") && explicit === "es") url.pathname = url.pathname.slice(3) || "/";
    const res = NextResponse.redirect(url);
    res.cookies.set(LANG_COOKIE, explicit, { path: "/", maxAge: LANG_COOKIE_MAX_AGE, sameSite: "lax" });
    return res;
  }

  const lang = fromCookieOrHeader(req);

  if (pathname.startsWith("/app")) {
    return NextResponse.next({ request: { headers: withLang(req, lang) } });
  }

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/es" ? "/" : pathname.slice(3);
    return NextResponse.redirect(url);
  }

  if (pathname === "/") {
    if (lang === "en") {
      const url = req.nextUrl.clone();
      url.pathname = "/en";
      return NextResponse.redirect(url);
    }
    const url = req.nextUrl.clone();
    url.pathname = "/es";
    return NextResponse.rewrite(url, { request: { headers: withLang(req, "es") } });
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return NextResponse.next({ request: { headers: withLang(req, "en") } });
  }

  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname}`;
  return NextResponse.rewrite(url, { request: { headers: withLang(req, lang) } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
