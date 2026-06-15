import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";

export const siteUrl = new URL(
  process.env.NEXTAUTH_URL ?? "http://127.0.0.1:3010",
);

export function localizedMetadata({
  locale,
  title,
  description,
  path = "",
  image = "/assets/hero-craft-v2.png",
  type = "website",
}: {
  locale: Locale;
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  const routeSuffix = suffix === "/" ? "" : suffix;
  const localizedPath = `/${locale}${routeSuffix}`;

  return {
    title,
    description,
    alternates: {
      canonical: localizedPath,
      languages: {
        id: `/id${routeSuffix}`,
        en: `/en${routeSuffix}`,
      },
    },
    openGraph: {
      type,
      title,
      description,
      url: localizedPath,
      siteName: "Lokalan",
      locale: locale === "id" ? "id_ID" : "en_US",
      images: [{ url: image, alt: title }],
    },
  };
}
