import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";
import { getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { localizedMetadata } from "@/lib/metadata";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const post = await prisma.blogPost.findFirst({
    where: { slug: route.slug, status: "PUBLISHED" },
  });
  if (!post) notFound();

  return localizedMetadata({
    locale,
    title: localize(locale, post, "title"),
    description: localize(locale, post, "excerpt"),
    path: `/articles/${post.slug}`,
    image: post.imageUrl,
    type: "article",
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const post = await prisma.blogPost.findFirst({
    where: { slug: route.slug, status: "PUBLISHED" },
  });
  if (!post) notFound();

  const title = localize(locale, post, "title");
  const content = localize(locale, post, "content").split(/\n\s*\n/);

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="relative aspect-[16/8] min-h-72 w-full overflow-hidden bg-stone-900 md:min-h-96">
        <Image
          src={post.imageUrl}
          alt={title}
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-stone-950/55" />
        <div className="relative z-10 mx-auto flex h-full min-h-72 max-w-5xl flex-col justify-end px-4 py-8 text-white md:min-h-96 md:py-12 lg:px-6">
          <p className="mb-3 text-sm font-bold text-amber-300">
            {locale === "id" ? "Cerita Budaya" : "Culture Story"}
          </p>
          <h1 className="font-editorial max-w-4xl text-4xl leading-[1.08] md:text-6xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-stone-100">
            {localize(locale, post, "excerpt")}
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 py-8 lg:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <Link
            href={withLocale(locale, "/articles")}
            className="inline-flex items-center gap-2 text-sm font-black text-emerald-800"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {locale === "id" ? "Kembali ke artikel" : "Back to articles"}
          </Link>
          <time className="text-sm font-semibold text-stone-500">
            {formatDate(post.publishedAt ?? post.createdAt, locale)}
          </time>
        </div>

        <article className="article-prose mx-auto max-w-3xl space-y-7 text-base leading-8 text-stone-700">
          {content.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </article>
      </div>
    </main>
  );
}
