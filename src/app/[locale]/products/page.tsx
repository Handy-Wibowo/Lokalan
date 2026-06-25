import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { CatalogFilters } from "@/components/catalog-filters";
import { ProductCard } from "@/components/product-card";
import { EmptyState, PageShell, SectionHeader } from "@/components/ui";
import { priceInputToIdr } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize, type Locale, withLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { localizedMetadata } from "@/lib/metadata";

type SearchParams = Record<string, string | string[] | undefined>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await getLocaleFromParams(params);
  return localizedMetadata({
    locale,
    title: locale === "id" ? "Katalog Kerajinan" : "Handicraft Catalog",
    description:
      locale === "id"
        ? "Temukan produk kerajinan lokal Indonesia berdasarkan kategori, asal daerah, harga, dan verifikasi."
        : "Discover Indonesian handicrafts by category, origin region, price, and verification.",
    path: "/products",
    image: "/assets/batik-v2.png",
  });
}

function value(params: SearchParams, key: string) {
  const raw = params[key];
  return Array.isArray(raw) ? raw[0] : raw;
}

async function getProducts(locale: Locale, searchParams: SearchParams) {
  const q = value(searchParams, "q")?.trim();
  const category = value(searchParams, "category");
  const region = value(searchParams, "region")?.trim();
  const min = priceInputToIdr(value(searchParams, "min"), locale);
  const max = priceInputToIdr(value(searchParams, "max"), locale);
  const rating = Number(value(searchParams, "rating") ?? 0);
  const verified = value(searchParams, "verified") === "on";

  return prisma.product.findMany({
    where: {
      isActive: true,
      ...(q
        ? {
            OR: [
              { nameId: { contains: q } },
              { nameEn: { contains: q } },
              { descriptionId: { contains: q } },
              { descriptionEn: { contains: q } },
              { originRegion: { contains: q } },
            ],
          }
        : {}),
      ...(category ? { category: { slug: category } } : {}),
      ...(region ? { originRegion: { contains: region } } : {}),
      ...(min ? { price: { gte: min } } : {}),
      ...(max ? { price: { lte: max } } : {}),
      ...(rating ? { averageRating: { gte: rating } } : {}),
      ...(verified ? { verificationStatus: "APPROVED", isVerifiedProduct: true } : {}),
    },
    include: { seller: true, images: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ verificationStatus: "asc" }, { averageRating: "desc" }],
  });
}

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const locale = await getLocaleFromParams(params);
  const query = await searchParams;
  const dict = getDictionary(locale);
  const [products, categories] = await Promise.all([
    getProducts(locale, query),
    prisma.category.findMany({ orderBy: { nameEn: "asc" } }),
  ]);

  return (
    <PageShell>
      <SectionHeader
        title={dict.nav.products}
        editorial
        description={
          locale === "id"
            ? "Cari kerajinan berdasarkan kata kunci, kategori, harga, asal daerah, rating, dan status verifikasi."
            : "Search crafts by keyword, category, price, origin region, rating, and verification status."
        }
      />

      <div className="grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
        <CatalogFilters locale={locale}>
          <form className="space-y-5">
            <label className="form-label">
              {dict.common.search}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 size-4 text-stone-400" />
                <input
                  className="form-input pl-9"
                  name="q"
                  defaultValue={value(query, "q")}
                  placeholder={locale === "id" ? "batik, Bali, kayu..." : "batik, Bali, wood..."}
                />
              </div>
            </label>
            <label className="form-label">
              {dict.common.category}
              <select className="form-select" name="category" defaultValue={value(query, "category") ?? ""}>
                <option value="">{locale === "id" ? "Semua kategori" : "All categories"}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {localize(locale, category, "name")}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-label">
              {dict.common.origin}
              <input className="form-input" name="region" defaultValue={value(query, "region")} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="form-label">
                {locale === "id" ? "Harga min." : "Min. price"}
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  step={locale === "id" ? "1000" : "0.01"}
                  name="min"
                  defaultValue={value(query, "min")}
                />
              </label>
              <label className="form-label">
                {locale === "id" ? "Harga maks." : "Max. price"}
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  step={locale === "id" ? "1000" : "0.01"}
                  name="max"
                  defaultValue={value(query, "max")}
                />
              </label>
            </div>
            <label className="form-label">
              {dict.common.rating}
              <select className="form-select" name="rating" defaultValue={value(query, "rating") ?? ""}>
                <option value="">{locale === "id" ? "Semua rating" : "Any rating"}</option>
                <option value="4">4+</option>
                <option value="4.5">4.5+</option>
              </select>
            </label>
            <label className="flex min-h-11 items-center gap-3 text-sm font-bold text-stone-700">
              <input className="size-4 accent-emerald-800" type="checkbox" name="verified" defaultChecked={value(query, "verified") === "on"} />
              {locale === "id" ? "Produk terverifikasi saja" : "Verified products only"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Link className="btn-secondary" href={withLocale(locale, "/products")}>
                {dict.common.reset}
              </Link>
              <button className="btn-primary" type="submit">
                {dict.common.filter}
              </button>
            </div>
          </form>
        </CatalogFilters>

        <section aria-label={locale === "id" ? "Hasil katalog" : "Catalog results"}>
          {products.length ? (
            <>
              <div className="mb-6 flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
                <p className="text-sm font-semibold text-stone-600">
                  {products.length} {locale === "id" ? "produk ditemukan" : "products found"}
                </p>
                <p className="hidden text-xs text-stone-500 sm:block">
                  {locale === "id"
                    ? "Harga dalam Rupiah Indonesia"
                    : "Prices in US Dollars at the fixed demo rate"}
                </p>
              </div>
              <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
                ))}
              </div>
            </>
          ) : (
            <EmptyState message={dict.common.empty} />
          )}
        </section>
      </div>
    </PageShell>
  );
}
