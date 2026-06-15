import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { MapPin, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { PageShell, SectionHeader, VerificationBadge } from "@/components/ui";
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
    <PageShell className="space-y-14 md:space-y-20">
      <section className="artisan-profile-hero overflow-hidden rounded-xl bg-emerald-950 text-white">
        <div className="grid md:grid-cols-[minmax(18rem,.8fr)_minmax(0,1.2fr)]">
          <div className="relative min-h-80 md:min-h-[32rem]">
          <Image
            src={seller.logoUrl ?? defaultSellerLogo}
            alt={seller.storeName}
            fill
            priority
            sizes="(min-width: 768px) 42vw, 100vw"
            className="object-cover"
          />
          </div>
          <div className="flex flex-col justify-center p-6 md:p-10 lg:p-14">
            <div className="mb-5 flex flex-wrap gap-2">
              <VerificationBadge status={seller.verificationStatus} locale={locale} />
            </div>
            <p className="inline-flex items-center gap-2 text-sm font-bold text-emerald-200">
              <ShieldCheck className="size-4" aria-hidden />
              {locale === "id" ? "Profil perajin Lokalan" : "Lokalan artisan profile"}
            </p>
            <h1 className="font-editorial mt-3 text-4xl leading-tight md:text-6xl">{seller.storeName}</h1>
            <p className="mt-4 text-base font-semibold text-white/80">{seller.artisanName}</p>
            <p className="mt-2 inline-flex items-center gap-2 text-sm text-white/60">
              <MapPin className="size-4" aria-hidden />
              {seller.location}
            </p>
            <p className="mt-6 max-w-2xl leading-8 text-white/75">
              {localize(locale, seller, "description")}
            </p>
          </div>
        </div>
      </section>

      <SectionHeader
        title={locale === "id" ? "Produk dari seller ini" : "Products from this seller"}
        editorial
        description={
          locale === "id"
            ? `Karya dari ${seller.originRegion} yang tersedia di katalog Lokalan.`
            : `Works from ${seller.originRegion} available in the Lokalan catalog.`
        }
      />
      <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {seller.products.map((product, index) => (
          <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
        ))}
      </div>
    </PageShell>
  );
}
