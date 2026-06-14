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
    <PageShell>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <div className="relative aspect-[4/3] w-full">
          <Image src={image} alt={name} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="rounded-lg object-cover shadow-sm" />
        </div>
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <VerificationBadge status={product.verificationStatus} />
            {product.isHandmade ? <Badge tone="amber">Handmade</Badge> : null}
            {product.isLocalProduct ? <Badge>Local Product</Badge> : null}
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-800">
              {localize(locale, product.category, "name")} · {product.originRegion}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-950 md:text-4xl">
              {name}
            </h1>
            <p className="mt-3 text-2xl font-black text-emerald-800">
              {formatCurrency(product.price)}
            </p>
          </div>
          <p className="leading-7 text-stone-700">{localize(locale, product, "description")}</p>

          <div className="grid gap-3 rounded-lg border border-stone-200 bg-white p-4 text-sm sm:grid-cols-2">
            <p><strong>{dict.common.material}:</strong> {localize(locale, product, "material")}</p>
            <p><strong>{dict.common.size}:</strong> {product.size}</p>
            <p><strong>{dict.common.stock}:</strong> {product.stock}</p>
            <p><strong>{dict.common.rating}:</strong> ★ {product.averageRating.toFixed(1)}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <form action={addToCart} className="flex gap-2">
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
              <SubmitButton className="btn-primary" pendingLabel={dict.common.processing}>
                {dict.common.addToCart}
              </SubmitButton>
            </form>
            <form action={addToCart}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="quantity" value="1" />
              <SubmitButton className="btn-secondary" pendingLabel={dict.common.processing}>
                {dict.common.buyNow}
              </SubmitButton>
            </form>
          </div>

          <Card className="p-5">
            <h2 className="font-black text-stone-950">{dict.common.story}</h2>
            <p className="mt-2 leading-7 text-stone-700">{localize(locale, product, "culturalStory")}</p>
          </Card>

          <Card className="p-5">
            <h2 className="font-black text-stone-950">
              {locale === "id" ? "Profil Seller" : "Seller Profile"}
            </h2>
            <p className="mt-2 font-semibold text-stone-700">
              {product.seller.storeName} · {product.seller.artisanName}
            </p>
            <p className="mt-1 text-sm text-stone-600">{product.seller.location}</p>
            <Link
              href={withLocale(locale, `/artisans/${product.seller.slug}`)}
              className="mt-3 inline-block text-sm font-bold text-emerald-800"
            >
              {locale === "id" ? "Lihat profil perajin" : "View artisan profile"}
            </Link>
          </Card>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-black text-stone-950">{dict.common.reviews}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {product.reviews.length ? (
            product.reviews.map((review) => (
              <Card key={review.id} className="p-5">
                <p className="font-black text-amber-600">{"★".repeat(review.rating)}</p>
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
