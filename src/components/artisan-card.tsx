import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Seller } from "@prisma/client";
import { VerificationBadge } from "@/components/ui";
import { localize, type Locale, withLocale } from "@/lib/i18n";
import { defaultSellerLogo } from "@/lib/urls";

export function ArtisanCard({
  seller,
  locale,
}: {
  seller: Seller;
  locale: Locale;
}) {
  return (
    <article className="artisan-card group">
      <Link
        href={withLocale(locale, `/artisans/${seller.slug}`)}
        className="media-zoom relative block aspect-[4/5] overflow-hidden rounded-xl bg-stone-100"
      >
        <Image
          src={seller.logoUrl ?? defaultSellerLogo}
          alt={seller.storeName}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        <span className="absolute left-3 top-3">
          <VerificationBadge status={seller.verificationStatus} locale={locale} />
        </span>
      </Link>
      <div className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-editorial text-xl text-stone-950">{seller.storeName}</h3>
            <p className="mt-1 text-sm font-semibold text-stone-600">{seller.artisanName}</p>
          </div>
          <Link
            href={withLocale(locale, `/artisans/${seller.slug}`)}
            className="icon-link"
            aria-label={locale === "id" ? `Lihat ${seller.storeName}` : `View ${seller.storeName}`}
          >
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">
          {localize(locale, seller, "description")}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500">
          <MapPin className="size-3.5" aria-hidden />
          {seller.originRegion}
        </p>
      </div>
    </article>
  );
}
