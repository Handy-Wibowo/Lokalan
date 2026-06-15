import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { EmptyState, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { localizedMetadata } from "@/lib/metadata";
import { defaultProductImage } from "@/lib/urls";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const category = await prisma.category.findUnique({ where: { slug: route.slug } });
  if (!category) notFound();

  return localizedMetadata({
    locale,
    title: localize(locale, category, "name"),
    description: localize(locale, category, "description"),
    path: `/categories/${category.slug}`,
    image: category.imageUrl ?? defaultProductImage,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const dict = getDictionary(locale);
  const category = await prisma.category.findUnique({
    where: { slug: route.slug },
    include: {
      products: {
        where: { isActive: true },
        include: { seller: true, images: { orderBy: { sortOrder: "asc" } } },
      },
    },
  });
  if (!category) notFound();

  return (
    <PageShell>
      <SectionHeader
        title={localize(locale, category, "name")}
        description={localize(locale, category, "description")}
        editorial
      />
      {category.products.length ? (
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {category.products.map((product, index) => (
            <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
          ))}
        </div>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </PageShell>
  );
}
