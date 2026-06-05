import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

export function GET(request: NextRequest) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") ?? undefined;
  const next = url.searchParams.get("next") ?? `/${defaultLocale}`;
  const safeLocale = isLocale(locale) ? locale : defaultLocale;
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : `/${safeLocale}`;
  const response = NextResponse.redirect(new URL(safeNext, request.url));

  response.cookies.set("NEXT_LOCALE", safeLocale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return response;
}
