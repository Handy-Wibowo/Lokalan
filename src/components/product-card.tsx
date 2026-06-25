import Link from "next/link";
import Image from "next/image";
import type { Product, ProductImage, Seller } from "@prisma/client";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { VerificationBadge } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { localize, type Locale, withLocale } from "@/lib/i18n";
import { defaultProductImage } from "@/lib/urls";

type ProductWithRelations = Product & {
  seller: Seller;
  images: ProductImage[];
};

export function ProductCard({
  product,
  locale,
  priority = false,
}: {
  product: ProductWithRelations;
  locale: Locale;
  priority?: boolean;
}) {
  const name = localize(locale, product, "name");
  const image = product.images[0]?.url ?? defaultProductImage;

  return (
    <article className="product-card group">
      <Link className="media-zoom relative block overflow-hidden rounded-xl" href={withLocale(locale, `/products/${product.slug}`)}>
        <div className="relative aspect-[4/5] w-full bg-stone-100">
          <Image
            src={image}
            alt={name}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        {product.verificationStatus === "APPROVED" ? (
          <span className="absolute left-3 top-3">
            <VerificationBadge status={product.verificationStatus} locale={locale} />
          </span>
        ) : null}
        <span className="product-card-arrow" aria-hidden>
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
      <div className="space-y-3 pt-4">
        <div className="flex items-start justify-between gap-4">
          <Link
            href={withLocale(locale, `/products/${product.slug}`)}
            className="font-editorial text-xl leading-tight text-stone-950 transition-colors group-hover:text-emerald-800"
          >
            {name}
          </Link>
          <p className="shrink-0 text-sm font-extrabold text-emerald-800">{formatCurrency(product.price, locale)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-500">
          <Link
            href={withLocale(locale, `/artisans/${product.seller.slug}`)}
            className="inline-flex items-center gap-1.5 hover:text-emerald-800"
          >
            <MapPin className="size-3.5" aria-hidden />
            {product.originRegion}
          </Link>
          <p className="inline-flex items-center gap-1" aria-label={`${product.averageRating.toFixed(1)} rating`}>
            <Star className="size-3.5 fill-current text-amber-600" aria-hidden />
            {product.averageRating.toFixed(1)}
          </p>
        </div>
        <p className="text-xs text-stone-500">{product.seller.storeName}</p>
      </div>
    </article>
  );
}
