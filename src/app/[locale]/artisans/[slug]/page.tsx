import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ProductCard } from "@/components/product-card";
import { Card, PageShell, SectionHeader, VerificationBadge } from "@/components/ui";
import { getLocaleFromParams, localize } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { defaultSellerLogo } from "@/lib/urls";
import { localizedMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const seller = await prisma.seller.findUnique({ where: { slug: route.slug } });
  if (!seller) notFound();

  return localizedMetadata({
    locale,
    title: seller.storeName,
    description: localize(locale, seller, "description"),
    path: `/artisans/${seller.slug}`,
    image: seller.logoUrl ?? defaultSellerLogo,
  });
}

export default async function ArtisanPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const seller = await prisma.seller.findUnique({
    where: { slug: route.slug },
    include: {
      products: {
        where: { isActive: true },
        include: { seller: true, images: { orderBy: { sortOrder: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!seller) notFound();

  return (
    <PageShell>
      <Card className="mb-8 p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <Image
            src={seller.logoUrl ?? defaultSellerLogo}
            alt={seller.storeName}
            width={112}
            height={112}
            className="size-28 rounded-lg object-cover"
          />
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <VerificationBadge status={seller.verificationStatus} />
            </div>
            <h1 className="text-3xl font-black text-stone-950">{seller.storeName}</h1>
            <p className="mt-1 font-semibold text-stone-700">
              {seller.artisanName} · {seller.location}
            </p>
            <p className="mt-3 max-w-3xl leading-7 text-stone-700">
              {localize(locale, seller, "description")}
            </p>
          </div>
        </div>
      </Card>

      <SectionHeader
        title={locale === "id" ? "Produk dari seller ini" : "Products from this seller"}
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {seller.products.map((product, index) => (
          <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
        ))}
      </div>
    </PageShell>
  );
}
