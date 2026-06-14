import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { addToCart } from "@/features/cart/actions";
import { SubmitButton } from "@/components/submit-button";
import { Badge, Card, PageShell, VerificationBadge } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { defaultProductImage } from "@/lib/urls";
import { localizedMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const product = await prisma.product.findFirst({
    where: { slug: route.slug, isActive: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  if (!product) notFound();

  return localizedMetadata({
    locale,
    title: localize(locale, product, "name"),
    description: localize(locale, product, "description"),
    path: `/products/${product.slug}`,
    image: product.images[0]?.url ?? defaultProductImage,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const dict = getDictionary(locale);
  const product = await prisma.product.findUnique({
    where: { slug: route.slug },
    include: {
      category: true,
      seller: true,
      images: { orderBy: { sortOrder: "asc" } },
      reviews: {
        where: { moderationStatus: "APPROVED" },
        include: { buyer: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      },
    },
  });

  if (!product || !product.isActive) notFound();

  const name = localize(locale, product, "name");
  const image = product.images[0]?.url ?? defaultProductImage;

  return (
    <PageShell className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(22rem,.8fr)] lg:gap-12">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
          <Image src={image} alt={name} fill priority sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
        </div>
        <div className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
          <div className="flex flex-wrap gap-2">
            <VerificationBadge status={product.verificationStatus} />
            {product.isHandmade ? <Badge tone="amber">Handmade</Badge> : null}
            {product.isLocalProduct ? <Badge>Local Product</Badge> : null}
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-800">
              {localize(locale, product.category, "name")} - {product.originRegion}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight text-stone-950 md:text-4xl">
              {name}
            </h1>
            <p className="mt-3 text-2xl font-extrabold text-emerald-800">
              {formatCurrency(product.price)}
            </p>
          </div>
          <p className="leading-7 text-stone-700">{localize(locale, product, "description")}</p>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-stone-200 py-5 text-sm">
            <div>
              <dt className="text-stone-500">{dict.common.material}</dt>
              <dd className="mt-1 font-bold text-stone-950">{localize(locale, product, "material")}</dd>
            </div>
            <div>
              <dt className="text-stone-500">{dict.common.size}</dt>
              <dd className="mt-1 font-bold text-stone-950">{product.size}</dd>
            </div>
            <div>
              <dt className="text-stone-500">{dict.common.stock}</dt>
              <dd className="mt-1 font-bold text-stone-950">{product.stock}</dd>
            </div>
            <div>
              <dt className="text-stone-500">{dict.common.rating}</dt>
              <dd className="mt-1 font-bold text-stone-950">★ {product.averageRating.toFixed(1)}</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row">
              <form action={addToCart} className="flex flex-1 gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="productId" value={product.id} />
                <input
                  className="form-input w-20"
                  type="number"
                  name="quantity"
                  min="1"
                  max={product.stock}
                  defaultValue="1"
                  aria-label={locale === "id" ? "Jumlah produk" : "Product quantity"}
                />
                <SubmitButton className="btn-primary flex-1" pendingLabel={dict.common.processing}>
                  {dict.common.addToCart}
                </SubmitButton>
              </form>
              <form action={addToCart}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="quantity" value="1" />
                <SubmitButton className="btn-secondary w-full" pendingLabel={dict.common.processing}>
                  {dict.common.buyNow}
                </SubmitButton>
              </form>
            </div>
          </div>

          <div className="border-t border-stone-200 pt-5">
            <h2 className="font-extrabold text-stone-950">
              {locale === "id" ? "Profil Seller" : "Seller Profile"}
            </h2>
            <p className="mt-2 font-semibold text-stone-700">
              {product.seller.storeName} - {product.seller.artisanName}
            </p>
            <p className="mt-1 text-sm text-stone-600">{product.seller.location}</p>
            <Link
              href={withLocale(locale, `/artisans/${product.seller.slug}`)}
              className="mt-3 inline-block text-sm font-bold text-emerald-800"
            >
              {locale === "id" ? "Lihat profil perajin" : "View artisan profile"}
            </Link>
          </div>
        </div>
      </div>

      <section className="grid gap-6 border-y border-stone-200 py-10 lg:grid-cols-[minmax(12rem,.45fr)_minmax(0,1fr)] lg:gap-12">
        <h2 className="text-2xl font-extrabold text-stone-950">{dict.common.story}</h2>
        <p className="max-w-3xl text-base leading-8 text-stone-700">
          {localize(locale, product, "culturalStory")}
        </p>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-extrabold text-stone-950">{dict.common.reviews}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {product.reviews.length ? (
            product.reviews.map((review) => (
              <Card key={review.id} className="p-5">
                <p className="font-extrabold text-amber-600">{"★".repeat(review.rating)}</p>
                <p className="mt-2 text-sm leading-6 text-stone-700">{review.comment}</p>
                <p className="mt-3 text-xs font-bold text-stone-500">{review.buyer.name}</p>
              </Card>
            ))
          ) : (
            <p className="text-sm text-stone-600">{dict.common.empty}</p>
          )}
        </div>
      </section>
    </PageShell>
  );
}
