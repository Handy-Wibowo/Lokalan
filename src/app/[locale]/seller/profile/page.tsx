import Image from "next/image";
import { SellerProfileForm } from "@/components/seller-profile-form";
import { SellerNav } from "@/components/seller-nav";
import { Card, PageShell, SectionHeader, VerificationBadge } from "@/components/ui";
import { getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { defaultSellerLogo } from "@/lib/urls";

export default async function SellerProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  if (!seller) return null;

  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SectionHeader
        title={locale === "id" ? "Profil Seller" : "Seller Profile"}
        description={
          locale === "id"
            ? "Perubahan informasi publik akan menunggu verifikasi ulang admin."
            : "Changes to public information will await admin reverification."
        }
      />
      <Card className="p-6">
        <div className="flex flex-col gap-5 md:flex-row">
          <Image src={seller.logoUrl ?? defaultSellerLogo} alt={seller.storeName} width={112} height={112} loading="eager" className="size-28 rounded-lg object-cover" />
          <div>
            <VerificationBadge status={seller.verificationStatus} />
            <h1 className="mt-3 text-3xl font-black text-stone-950">{seller.storeName}</h1>
            <p className="mt-1 font-semibold text-stone-700">{seller.artisanName} · {seller.location}</p>
            <p className="mt-3 max-w-3xl leading-7 text-stone-700">{localize(locale, seller, "description")}</p>
          </div>
        </div>
      </Card>
      <Card className="mt-6 p-6">
        <h2 className="mb-5 text-xl font-black text-stone-950">
          {locale === "id" ? "Edit Informasi Publik" : "Edit Public Information"}
        </h2>
        <SellerProfileForm locale={locale} seller={seller} />
      </Card>
    </PageShell>
  );
}
