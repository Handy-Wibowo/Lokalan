"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { convertPriceQueryValue } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { locales } from "@/lib/i18n";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function localizedPath(nextLocale: Locale) {
    const parts = pathname.split("/");
    if (parts[1] === "id" || parts[1] === "en") {
      parts[1] = nextLocale;
    } else {
      parts.splice(1, 0, nextLocale);
    }
    const nextPath = parts.join("/") || `/${nextLocale}`;
    const nextSearchParams = new URLSearchParams(searchParams.toString());
    if (nextLocale !== locale) {
      for (const key of ["min", "max"]) {
        const value = nextSearchParams.get(key);
        if (value) {
          nextSearchParams.set(
            key,
            convertPriceQueryValue(value, locale, nextLocale),
          );
        }
      }
    }
    const query = nextSearchParams.toString();
    return query ? `${nextPath}?${query}` : nextPath;
  }

  function hrefFor(nextLocale: Locale) {
    const next = localizedPath(nextLocale);
    return `/api/locale?locale=${nextLocale}&next=${encodeURIComponent(next)}`;
  }

  return (
    <div
      className="grid grid-cols-2 overflow-hidden rounded-lg border border-stone-300 bg-white text-xs font-semibold"
      role="group"
      aria-label={locale === "id" ? "Pilih bahasa" : "Choose language"}
    >
      {locales.map((item) => (
        <a
          key={item}
          href={hrefFor(item)}
          className={
            item === locale
              ? "bg-emerald-700 px-2.5 py-2 text-white"
              : "bg-white px-2.5 py-2 text-stone-700 hover:bg-stone-100"
          }
          aria-current={item === locale ? "page" : undefined}
          aria-label={item === "id" ? "Bahasa Indonesia" : "English"}
        >
          {item.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
