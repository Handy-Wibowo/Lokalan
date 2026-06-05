import { AdminNav } from "@/components/admin-nav";
import { PageShell, SectionHeader, StatCard } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const [users, sellers, products, orders, revenue, commission] = await Promise.all([
    prisma.user.count(),
    prisma.seller.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.commission.aggregate({ _sum: { amount: true } }),
  ]);
  return (
    <PageShell>
      <AdminNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Laporan Dasar" : "Basic Reports"} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label={dict.dashboard.users} value={users} />
        <StatCard label={dict.dashboard.sellers} value={sellers} />
        <StatCard label={dict.dashboard.products} value={products} />
        <StatCard label={dict.dashboard.orders} value={orders} />
        <StatCard label={dict.dashboard.revenue} value={formatCurrency(revenue._sum.total ?? 0)} />
        <StatCard label={dict.dashboard.commission} value={formatCurrency(commission._sum.amount ?? 0)} />
      </div>
    </PageShell>
  );
}
