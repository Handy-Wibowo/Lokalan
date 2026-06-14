import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { ArtisanCard } from "@/components/artisan-card";
import { ProductCard } from "@/components/product-card";
import { Card, PageShell } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { localizedMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const metadata = localizedMetadata({
    locale,
    title: "Lokalan",
    description: dict.home.heroSubtitle,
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
      take: 6,
      orderBy: { averageRating: "desc" },
    }),
    prisma.category.findMany({ take: 5, orderBy: { nameEn: "asc" } }),
    prisma.seller.findMany({
      where: { verificationStatus: "APPROVED" },
      take: 3,
      orderBy: { storeName: "asc" },
    }),
  ]);

  return (
    <>
      <section className="relative min-h-[560px] overflow-hidden bg-stone-950 text-white">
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
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(28,25,23,.9),rgba(28,25,23,.56),rgba(28,25,23,.18))]" />
        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl flex-col justify-center px-4 py-16 lg:px-6">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex rounded-md bg-amber-400 px-3 py-1 text-sm font-black text-stone-950">
              {dict.tagline}
            </p>
            <h1 className="text-4xl font-black leading-tight tracking-normal md:text-6xl">
              {dict.home.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-100 md:text-lg">
              {dict.home.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={withLocale(locale, "/products")} className="btn-primary">
                {dict.home.browse}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href={withLocale(locale, "/seller/register")} className="btn-secondary">
                {dict.home.sell}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PageShell className="space-y-12">
        <section className="grid gap-4 md:grid-cols-3">
          {[
            { icon: ShieldCheck, text: locale === "id" ? "Produk dan seller dapat diverifikasi admin." : "Products and sellers can be admin verified." },
            { icon: Sparkles, text: locale === "id" ? "Cerita budaya dan asal daerah tampil di detail produk." : "Cultural story and origin region are shown on product detail." },
            { icon: CheckCircle2, text: locale === "id" ? "Checkout, pembayaran, dan pengiriman masih mock untuk MVP." : "Checkout, payment, and shipping remain mock for MVP." },
          ].map((item) => (
            <Card key={item.text} className="p-5">
              <item.icon className="mb-3 size-6 text-emerald-700" aria-hidden />
              <p className="text-sm font-semibold leading-6 text-stone-700">{item.text}</p>
            </Card>
          ))}
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-stone-950">{dict.home.featuredProducts}</h2>
              <p className="mt-1 text-sm text-stone-600">{dict.home.platformIntro}</p>
            </div>
            <Link href={withLocale(locale, "/products")} className="text-sm font-black text-emerald-800">
              {dict.nav.products}
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-black text-stone-950">{dict.home.categories}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={withLocale(locale, `/categories/${category.slug}`)}
                className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm hover:border-emerald-700"
              >
                <p className="font-black text-stone-950">{localize(locale, category, "name")}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-600">
                  {localize(locale, category, "description")}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-black text-stone-950">{dict.home.featuredArtisans}</h2>
          <div className="grid gap-5 lg:grid-cols-3">
            {sellers.map((seller) => (
              <ArtisanCard key={seller.id} seller={seller} locale={locale} />
            ))}
          </div>
        </section>
      </PageShell>
    </>
  );
}
