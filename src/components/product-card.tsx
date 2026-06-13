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
}: {
  product: ProductWithRelations;
  locale: Locale;
}) {
  const name = localize(locale, product, "name");
  const description = localize(locale, product, "description");
  const image = product.images[0]?.url ?? defaultProductImage;

  return (
    <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={withLocale(locale, `/products/${product.slug}`)}>
        <div className="relative aspect-[4/3] w-full">
          <Image src={image} alt={name} fill loading="eager" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap gap-2">
          <VerificationBadge status={product.verificationStatus} />
          {product.isHandmade ? <Badge tone="amber">Handmade</Badge> : null}
          {product.isLocalProduct ? <Badge>Local</Badge> : null}
        </div>
        <div>
          <Link
            href={withLocale(locale, `/products/${product.slug}`)}
            className="text-lg font-black text-stone-950 hover:text-emerald-800"
          >
            {name}
          </Link>
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-stone-600">{description}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-base font-black text-emerald-800">{formatCurrency(product.price)}</p>
          <p className="text-xs font-semibold text-stone-500">★ {product.averageRating.toFixed(1)}</p>
        </div>
        <Link
          href={withLocale(locale, `/artisans/${product.seller.slug}`)}
          className="block text-xs font-bold text-stone-500 hover:text-emerald-800"
        >
          {product.seller.storeName} · {product.originRegion}
        </Link>
      </div>
    </article>
  );
}
