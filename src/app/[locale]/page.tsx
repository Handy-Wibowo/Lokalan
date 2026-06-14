import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Sparkles } from "lucide-react";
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
      <section className="relative min-h-[520px] overflow-hidden bg-stone-950 text-white md:min-h-[600px]">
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
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,20,15,.92),rgba(10,20,15,.58),rgba(10,20,15,.12))]" />
        <div className="relative z-10 mx-auto flex min-h-[520px] max-w-7xl flex-col justify-end px-4 pb-14 pt-20 md:min-h-[600px] md:justify-center md:py-20 lg:px-6">
          <div className="max-w-4xl">
            <p className="mb-4 text-sm font-bold text-amber-300">
              {dict.tagline}
            </p>
            <h1 className="max-w-5xl text-4xl font-extrabold leading-[1.08] md:text-[3.25rem] lg:text-[3.5rem]">
              {dict.home.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-100 md:text-lg md:leading-8">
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

      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-4 md:grid-cols-3 lg:px-6">
          {[
            { icon: ShieldCheck, text: locale === "id" ? "Produk dan seller dapat diverifikasi admin." : "Products and sellers can be admin verified." },
            { icon: Sparkles, text: locale === "id" ? "Cerita budaya dan asal daerah tampil di detail produk." : "Cultural story and origin region are shown on product detail." },
            { icon: CheckCircle2, text: locale === "id" ? "Checkout, pembayaran, dan pengiriman masih mock untuk MVP." : "Checkout, payment, and shipping remain mock for MVP." },
          ].map((item, index) => (
            <div
              key={item.text}
              className={`flex items-start gap-3 py-5 md:px-5 ${index ? "border-t md:border-l md:border-t-0" : ""}`}
            >
              <item.icon className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden />
              <p className="text-sm font-semibold leading-6 text-stone-700">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <PageShell className="space-y-16 md:space-y-20">
        <section>
          <div className="mb-7 max-w-2xl">
            <div>
              <h2 className="text-2xl font-extrabold text-stone-950 md:text-3xl">{dict.home.featuredProducts}</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600 md:text-base">{dict.home.platformIntro}</p>
            </div>
          </div>
          <div className="mb-5 flex justify-end">
            <Link href={withLocale(locale, "/products")} className="text-sm font-black text-emerald-800">
              {locale === "id" ? "Lihat semua produk" : "View all products"} <span aria-hidden>→</span>
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
            ))}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[minmax(14rem,.65fr)_minmax(0,1.35fr)] lg:gap-12">
          <div>
            <h2 className="text-2xl font-extrabold text-stone-950 md:text-3xl">{dict.home.categories}</h2>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              {locale === "id"
                ? "Jelajahi karya berdasarkan tradisi bahan dan teknik yang membentuknya."
                : "Explore works through the material traditions and techniques that shape them."}
            </p>
          </div>
          <div className="border-t border-stone-200">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={withLocale(locale, `/categories/${category.slug}`)}
                className="group grid gap-2 border-b border-stone-200 py-5 sm:grid-cols-[2rem_minmax(9rem,.6fr)_1fr_auto] sm:items-center"
              >
                <span className="text-xs font-bold text-stone-600">{String(index + 1).padStart(2, "0")}</span>
                <p className="font-extrabold text-stone-950 group-hover:text-emerald-800">{localize(locale, category, "name")}</p>
                <p className="line-clamp-2 text-sm leading-6 text-stone-600">
                  {localize(locale, category, "description")}
                </p>
                <ArrowRight className="hidden size-4 text-emerald-700 sm:block" aria-hidden />
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-emerald-950 px-5 py-8 text-white md:px-8 md:py-10">
          <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                <MapPin className="size-4" aria-hidden />
                {locale === "id" ? "Dari berbagai daerah Indonesia" : "From regions across Indonesia"}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">{dict.home.featuredArtisans}</h2>
            </div>
          </div>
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
