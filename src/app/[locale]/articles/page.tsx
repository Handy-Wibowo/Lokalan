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
        description={
          locale === "id"
            ? "Mengenal proses, nilai budaya, dan komunitas di balik kerajinan lokal Indonesia."
            : "Explore the processes, cultural values, and communities behind Indonesian handicrafts."
        }
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) => (
          <Card key={post.id} className="overflow-hidden">
            <Link
              href={withLocale(locale, `/articles/${post.slug}`)}
              className="block h-full"
            >
              <div className="relative aspect-[16/9]">
                <Image
                  src={post.imageUrl}
                  alt={localize(locale, post, "title")}
                  fill
                  priority={index === 0}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <p className="mb-2 text-xs font-bold uppercase text-emerald-700">
                  {locale === "id" ? "Cerita Budaya" : "Culture Story"}
                </p>
                <h2 className="text-xl font-black text-stone-950">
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
