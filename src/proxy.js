import { NextResponse } from "next/server";
import { localeFromPath } from "./weard/routes.js";
import { getHtmlLang } from "./i18n/config.js";

export function proxy(request) {
  const locale = localeFromPath(request.nextUrl.pathname);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-weard-html-lang", getHtmlLang(locale));
  requestHeaders.set("x-weard-locale", locale);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/", "/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
