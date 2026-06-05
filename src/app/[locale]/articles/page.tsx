import Link from "next/link";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { getLocaleFromParams, localize } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <PageShell>
      <SectionHeader
        title={locale === "id" ? "Cerita Budaya" : "Culture Stories"}
        description={
          locale === "id"
            ? "Placeholder artikel SEO tentang budaya lokal dan cerita produk."
            : "SEO article placeholders about local culture and product stories."
        }
      />
      <div className="grid gap-5 md:grid-cols-2">
        {posts.map((post) => (
          <Card key={post.id} className="p-5">
            <p className="mb-2 text-xs font-bold uppercase text-emerald-700">{post.status}</p>
            <h2 className="text-xl font-black text-stone-950">{localize(locale, post, "title")}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600">{localize(locale, post, "excerpt")}</p>
            <p className="mt-4 text-xs font-semibold text-stone-500">
              {formatDate(post.createdAt, locale)}
            </p>
            <Link href="#" className="mt-4 inline-block text-sm font-bold text-emerald-800">
              {locale === "id" ? "Direncanakan setelah MVP" : "Planned after MVP"}
            </Link>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
