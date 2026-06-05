import { SellerNav } from "@/components/seller-nav";
import { PageShell, SectionHeader, StatCard } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function SellerDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  if (!seller) return null;
  const [productCount, orderCount, revenue] = await Promise.all([
    prisma.product.count({ where: { sellerId: seller.id, isActive: true } }),
    prisma.order.count({ where: { sellerId: seller.id } }),
    prisma.order.aggregate({ where: { sellerId: seller.id }, _sum: { total: true } }),
  ]);

  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SectionHeader title={dict.dashboard.sellerTitle} description={seller.storeName} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label={dict.dashboard.products} value={productCount} />
        <StatCard label={dict.dashboard.orders} value={orderCount} />
        <StatCard label={dict.dashboard.revenue} value={formatCurrency(revenue._sum.total ?? 0)} />
      </div>
    </PageShell>
  );
}
