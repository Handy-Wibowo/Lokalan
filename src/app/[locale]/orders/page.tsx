import Link from "next/link";
import { Card, EmptyState, PageShell, SectionHeader, StatusBadge } from "@/components/ui";
import { formatCurrency, formatDate, orderStatusLabel } from "@/lib/format";
import { getDictionary, getLocaleFromParams, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function OrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["BUYER"]);
  const orders = await prisma.order.findMany({
    where: { buyerId: user.id },
    include: { seller: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageShell>
      <SectionHeader title={dict.nav.orders} />
      {orders.length ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <StatusBadge status={order.status} locale={locale} />
                    <span className="text-xs font-bold text-stone-500">
                      {formatDate(order.createdAt, locale)}
                    </span>
                  </div>
                  <Link
                    href={withLocale(locale, `/orders/${order.id}`)}
                    className="font-extrabold text-stone-950 hover:text-emerald-800"
                  >
                    {locale === "id" ? "Pesanan" : "Order"} #{order.id.slice(-8)}
                  </Link>
                  <p className="mt-1 text-sm text-stone-600">
                    {order.seller.storeName} - {order.items.length} item - {orderStatusLabel(order.status, locale)}
                  </p>
                </div>
                <p className="text-lg font-extrabold text-emerald-800">{formatCurrency(order.total, locale)}</p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </PageShell>
  );
}
