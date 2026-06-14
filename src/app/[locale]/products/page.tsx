import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { CatalogFilters } from "@/components/catalog-filters";
import { ProductCard } from "@/components/product-card";
import { EmptyState, PageShell, SectionHeader } from "@/components/ui";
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
  const min = Number(value(searchParams, "min") ?? 0);
  const max = Number(value(searchParams, "max") ?? 0);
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
        description={
          locale === "id"
            ? "Cari kerajinan berdasarkan kata kunci, kategori, harga, asal daerah, rating, dan status verifikasi."
            : "Search crafts by keyword, category, price, origin region, rating, and verification status."
        }
      />

      <CatalogFilters locale={locale}>
      <form className="grid gap-3 md:grid-cols-6">
        <label className="form-label md:col-span-2">
          {dict.common.search}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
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
            <option value="">{locale === "id" ? "Semua" : "All"}</option>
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
        <label className="form-label">
          Min
          <input className="form-input" type="number" name="min" defaultValue={value(query, "min")} />
        </label>
        <label className="form-label">
          Max
          <input className="form-input" type="number" name="max" defaultValue={value(query, "max")} />
        </label>
        <label className="form-label">
          {dict.common.rating}
          <select className="form-select" name="rating" defaultValue={value(query, "rating") ?? ""}>
            <option value="">Any</option>
            <option value="4">4+</option>
            <option value="4.5">4.5+</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-bold text-stone-700 md:col-span-2">
          <input type="checkbox" name="verified" defaultChecked={value(query, "verified") === "on"} />
          {dict.common.verified}
        </label>
        <div className="flex gap-2 md:col-span-4 md:justify-end">
          <Link className="btn-secondary" href={withLocale(locale, "/products")}>
            {dict.common.reset}
          </Link>
          <button className="btn-primary" type="submit">
            {dict.common.filter}
          </button>
        </div>
      </form>
      </CatalogFilters>

      {products.length ? (
        <>
          <p className="mb-4 text-sm font-semibold text-stone-600">
            {products.length} {locale === "id" ? "produk ditemukan" : "products found"}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} locale={locale} priority={index === 0} />
          ))}
          </div>
        </>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </PageShell>
  );
}
