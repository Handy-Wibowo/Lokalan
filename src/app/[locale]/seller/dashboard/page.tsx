import { SellerAnalyticsView } from "@/components/analytics";
import { SellerNav } from "@/components/seller-nav";
import { PageShell } from "@/components/ui";
import { parseAnalyticsFilters } from "@/lib/analytics";
import { getDictionary, getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function SellerDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  if (!seller) return null;
  const filters = parseAnalyticsFilters(await searchParams);

  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SellerAnalyticsView
        locale={locale}
        sellerId={seller.id}
        storeName={seller.storeName}
        filters={filters}
        basePath="/seller/dashboard"
        title={dict.dashboard.sellerTitle}
      />
    </PageShell>
  );
}
