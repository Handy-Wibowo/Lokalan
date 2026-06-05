import { SellerNav } from "@/components/seller-nav";
import { PageShell, SectionHeader, StatCard } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function SellerReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  if (!seller) return null;
  const [orders, completed, revenue] = await Promise.all([
    prisma.order.count({ where: { sellerId: seller.id } }),
    prisma.order.count({ where: { sellerId: seller.id, status: "COMPLETED" } }),
    prisma.order.aggregate({ where: { sellerId: seller.id }, _sum: { total: true } }),
  ]);

  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Laporan Penjualan" : "Sales Report"} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label={locale === "id" ? "Total Pesanan" : "Total Orders"} value={orders} />
        <StatCard label={locale === "id" ? "Pesanan Selesai" : "Completed Orders"} value={completed} />
        <StatCard label={locale === "id" ? "Total Penjualan" : "Total Sales"} value={formatCurrency(revenue._sum.total ?? 0)} />
      </div>
    </PageShell>
  );
}
