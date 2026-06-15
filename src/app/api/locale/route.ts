import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

export function GET(request: NextRequest) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") ?? undefined;
  const next = url.searchParams.get("next") ?? `/${defaultLocale}`;
  const safeLocale = isLocale(locale) ? locale : defaultLocale;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : `/${safeLocale}`;
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocol =
    request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const requestOrigin = host ? `${protocol}://${host}` : url.origin;
  const response = NextResponse.redirect(new URL(safeNext, requestOrigin));

  response.cookies.set("NEXT_LOCALE", safeLocale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return response;
}
