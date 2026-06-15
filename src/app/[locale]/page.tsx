import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, Sparkles } from "lucide-react";
import { ArtisanCard } from "@/components/artisan-card";
import { ProductCard } from "@/components/product-card";
import { PageShell } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { localizedMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await getLocaleFromParams(params);
  const metadata = localizedMetadata({
    locale,
    title: "Lokalan",
    description:
      locale === "id"
        ? "Temukan kerajinan autentik dari perajin lokal, lengkap dengan asal daerah, verifikasi, dan cerita budayanya."
        : "Discover authentic crafts from local artisans, complete with regional origins, verification, and cultural stories.",
    image: "/assets/hero-craft-v2.png",
  });
  return { ...metadata, title: { absolute: "Lokalan" } };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const [products, categories, sellers] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, verificationStatus: "APPROVED" },
      include: { seller: true, images: { orderBy: { sortOrder: "asc" } } },
      take: 4,
      orderBy: { averageRating: "desc" },
    }),
    prisma.category.findMany({ take: 3, orderBy: { nameEn: "asc" } }),
    prisma.seller.findMany({
      where: { verificationStatus: "APPROVED" },
      take: 3,
      orderBy: { storeName: "asc" },
    }),
  ]);

  return (
    <>
      <section className="home-hero relative overflow-hidden bg-stone-950 text-white">
        <Image
          src="/assets/hero-craft-v2.png"
          alt={
            locale === "id"
              ? "Perajin Indonesia bekerja di antara batik, anyaman, ukiran, dan gerabah"
              : "An Indonesian artisan working among batik, woven crafts, carvings, and pottery"
          }
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="home-hero-scrim absolute inset-0" />
        <div className="relative z-10 mx-auto flex min-h-[inherit] max-w-7xl items-center justify-center px-4 py-16 text-center lg:px-6">
          <div className="home-hero-content max-w-4xl">
            <p className="mb-5 text-sm font-bold text-white/80">
              {dict.tagline}
            </p>
            <h1 className="font-editorial mx-auto max-w-5xl text-5xl leading-[1.05] md:text-6xl lg:text-[4.75rem]">
              {dict.home.heroTitle}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/80 md:text-lg md:leading-8">
              {dict.home.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={withLocale(locale, "/products")} className="btn-primary">
                {dict.home.browse}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href={withLocale(locale, "/seller/register")} className="hero-secondary-button">
                {dict.home.sell}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-band border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-4 md:grid-cols-3 lg:px-6">
          {[
            { icon: ShieldCheck, text: locale === "id" ? "Verifikasi produk dan perajin" : "Product and artisan verification" },
            { icon: Globe2, text: locale === "id" ? "Cerita tersedia dalam dua bahasa" : "Stories available in two languages" },
            { icon: CheckCircle2, text: locale === "id" ? "Transaksi aman untuk simulasi akademik" : "Safe academic transaction simulation" },
          ].map((item, index) => (
            <div
              key={item.text}
              className={`flex items-start gap-3 py-5 md:px-5 ${index ? "border-t md:border-l md:border-t-0" : ""}`}
            >
              <item.icon className="mt-0.5 size-5 shrink-0 text-terracotta" aria-hidden />
              <p className="text-sm font-semibold leading-6 text-stone-700">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <PageShell className="space-y-20 md:space-y-28">
        <section className="reveal-section">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="mb-2 text-sm font-bold text-terracotta">
                {locale === "id" ? "Koleksi terkurasi" : "Curated collections"}
              </p>
              <h2 className="font-editorial text-3xl text-stone-950 md:text-5xl">{dict.home.categories}</h2>
            </div>
            <Link href={withLocale(locale, "/products")} className="text-link">
              {locale === "id" ? "Lihat semua koleksi" : "View all collections"}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="collection-grid">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={withLocale(locale, `/categories/${category.slug}`)}
                className={`collection-tile group ${index === 0 ? "collection-tile-featured" : ""}`}
              >
                <Image
                  src={category.imageUrl ?? "/assets/hero-craft-v2.png"}
                  alt={localize(locale, category, "name")}
                  fill
                  sizes={index === 0 ? "(min-width: 768px) 65vw, 100vw" : "(min-width: 768px) 35vw, 100vw"}
                  className="object-cover"
                />
                <span className="collection-tile-scrim" />
                <span className="collection-copy relative z-10">
                  <span className="font-editorial block text-2xl text-white md:text-3xl">
                    {localize(locale, category, "name")}
                  </span>
                  <span className="mt-1 block max-w-md text-sm leading-6 text-white/75">
                    {localize(locale, category, "description")}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="reveal-section grid gap-10 lg:grid-cols-[minmax(14rem,.45fr)_minmax(0,1.55fr)]">
          <div>
            <p className="mb-2 text-sm font-bold text-terracotta">
              {locale === "id" ? "Kisah di balik karya" : "Stories behind the craft"}
            </p>
            <h2 className="font-editorial text-3xl text-stone-950 md:text-5xl">{dict.home.featuredArtisans}</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-stone-600 md:text-base">
              {locale === "id"
                ? "Kenali studio, daerah asal, dan manusia yang menjaga teknik kerajinan tetap hidup."
                : "Meet the studios, regions, and people keeping craft traditions alive."}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {sellers.map((seller) => (
              <ArtisanCard key={seller.id} seller={seller} locale={locale} />
            ))}
          </div>
        </section>

        <section className="reveal-section">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="font-editorial text-3xl text-stone-950 md:text-5xl">{dict.home.featuredProducts}</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600 md:text-base">{dict.home.platformIntro}</p>
          </div>
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Link href={withLocale(locale, "/products")} className="btn-secondary">
              {locale === "id" ? "Lihat seluruh produk" : "View all products"}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>

        <section className="home-manifesto reveal-section">
          <Sparkles className="size-5 text-terracotta" aria-hidden />
          <p className="font-editorial max-w-4xl text-3xl leading-[1.25] text-stone-950 md:text-5xl">
            {locale === "id"
              ? "Setiap produk membawa jejak bahan, daerah, dan tangan yang membentuknya."
              : "Every product carries the trace of its material, region, and the hands that shaped it."}
          </p>
          <Link href={withLocale(locale, "/articles")} className="text-link">
            {locale === "id" ? "Baca cerita budaya" : "Read culture stories"}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>
      </PageShell>
    </>
  );
}
