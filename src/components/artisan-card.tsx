import Link from "next/link";
import Image from "next/image";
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
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <Image
          src={seller.logoUrl ?? defaultSellerLogo}
          alt={seller.storeName}
          width={64}
          height={64}
          className="size-16 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="font-extrabold text-stone-950">{seller.storeName}</h3>
            <VerificationBadge status={seller.verificationStatus} />
          </div>
          <p className="text-sm font-semibold text-stone-600">
            {seller.artisanName} - {seller.originRegion}
          </p>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">
            {localize(locale, seller, "description")}
          </p>
          <Link
            href={withLocale(locale, `/artisans/${seller.slug}`)}
            className="mt-3 inline-block text-sm font-bold text-emerald-800 hover:text-emerald-950"
          >
            {locale === "id" ? "Lihat profil" : "View profile"}
          </Link>
        </div>
      </div>
    </article>
  );
}
