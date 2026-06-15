import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { localizedMetadata } from "@/lib/metadata";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await getLocaleFromParams(params);
  return localizedMetadata({
    locale,
    title: locale === "id" ? "Cerita Budaya" : "Culture Stories",
    description:
      locale === "id"
        ? "Artikel bilingual tentang proses, nilai budaya, dan komunitas di balik kerajinan lokal Indonesia."
        : "Bilingual articles about the process, cultural value, and communities behind Indonesian handicrafts.",
    path: "/articles",
    image: "/assets/article-product-stories.png",
  });
}

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <PageShell>
      <SectionHeader
        title={locale === "id" ? "Cerita Budaya" : "Culture Stories"}
        editorial
        description={
          locale === "id"
            ? "Mengenal proses, nilai budaya, dan komunitas di balik kerajinan lokal Indonesia."
            : "Explore the processes, cultural values, and communities behind Indonesian handicrafts."
        }
      />
      <div className="grid gap-6 md:grid-cols-2">
        {posts.map((post, index) => (
          <Card
            key={post.id}
            className={`group overflow-hidden ${index === 0 ? "md:col-span-2 md:grid md:grid-cols-[1.25fr_.75fr]" : ""}`}
          >
            <Link
              href={withLocale(locale, `/articles/${post.slug}`)}
              className={index === 0 ? "contents" : "block h-full"}
            >
              <div className={`media-zoom relative overflow-hidden ${index === 0 ? "min-h-64" : "aspect-[16/9]"}`}>
                <Image
                  src={post.imageUrl}
                  alt={localize(locale, post, "title")}
                  fill
                  priority={index === 0}
                  sizes={index === 0 ? "(min-width: 768px) 62vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                  className="object-cover"
                />
              </div>
              <div className={`p-5 ${index === 0 ? "md:flex md:flex-col md:justify-center md:p-8" : ""}`}>
                <p className="mb-2 text-xs font-bold text-terracotta">
                  {locale === "id" ? "Cerita Budaya" : "Culture Story"}
                </p>
                <h2 className={`${index === 0 ? "text-3xl md:text-4xl" : "text-2xl"} font-editorial leading-tight text-stone-950 group-hover:text-emerald-800`}>
                  {localize(locale, post, "title")}
                </h2>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  {localize(locale, post, "excerpt")}
                </p>
                <p className="mt-4 text-xs font-semibold text-stone-500">
                  {formatDate(post.publishedAt ?? post.createdAt, locale)}
                </p>
                <span className="mt-4 inline-block text-sm font-bold text-emerald-800">
                  {locale === "id" ? "Baca artikel" : "Read article"}
                </span>
              </div>
            </Link>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
