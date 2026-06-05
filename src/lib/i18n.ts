import en from "@/messages/en.json";
import id from "@/messages/id.json";

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "id";

export function isLocale(value: string | undefined): value is Locale {
  return value === "id" || value === "en";
}

export function getDictionary(locale: Locale) {
  return locale === "id" ? id : en;
}

export function localize<T extends Record<string, unknown>>(
  locale: Locale,
  item: T,
  base: string,
) {
  const key = `${base}${locale === "id" ? "Id" : "En"}`;
  return String(item[key] ?? "");
}

export async function getLocaleFromParams(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  return isLocale(locale) ? locale : defaultLocale;
}

export function withLocale(locale: Locale, path = "") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${normalized === "/" ? "" : normalized}`;
}
