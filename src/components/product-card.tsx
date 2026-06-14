import Link from "next/link";
import Image from "next/image";
import type { Product, ProductImage, Seller } from "@prisma/client";
import { Badge, VerificationBadge } from "@/components/ui";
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
  const description = localize(locale, product, "description");
  const image = product.images[0]?.url ?? defaultProductImage;

  return (
    <article className="group overflow-hidden rounded-xl bg-white shadow-[0_1px_0_var(--border)] transition duration-200 hover:shadow-[var(--shadow-md)]">
      <Link className="media-zoom block overflow-hidden" href={withLocale(locale, `/products/${product.slug}`)}>
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={image}
            alt={name}
            fill
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </Link>
      <div className="space-y-3 p-4 md:p-5">
        <div className="flex flex-wrap gap-2">
          <VerificationBadge status={product.verificationStatus} />
          {product.isHandmade ? <Badge tone="amber">Handmade</Badge> : null}
          {product.isLocalProduct ? <Badge>Local</Badge> : null}
        </div>
        <div>
          <Link
            href={withLocale(locale, `/products/${product.slug}`)}
            className="text-lg font-extrabold text-stone-950 transition-colors group-hover:text-emerald-800"
          >
            {name}
          </Link>
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-stone-600">{description}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-base font-extrabold text-emerald-800">{formatCurrency(product.price)}</p>
          <p className="text-xs font-semibold text-stone-500" aria-label={`${product.averageRating.toFixed(1)} rating`}>
            ★ {product.averageRating.toFixed(1)}
          </p>
        </div>
        <Link
          href={withLocale(locale, `/artisans/${product.seller.slug}`)}
          className="block text-xs font-bold text-stone-500 hover:text-emerald-800"
        >
          {product.seller.storeName} - {product.originRegion}
        </Link>
      </div>
    </article>
  );
}
