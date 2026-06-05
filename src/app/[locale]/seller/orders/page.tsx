import Link from "next/link";
import { updateSellerOrderStatus } from "@/features/seller/actions";
import { SellerNav } from "@/components/seller-nav";
import { Card, EmptyState, PageShell, SectionHeader, StatusBadge } from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";
import { getDictionary, getLocaleFromParams, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const statuses = ["PAID", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"];

export default async function SellerOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  if (!seller) return null;
  const orders = await prisma.order.findMany({
    where: { sellerId: seller.id },
    include: { buyer: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Pesanan Masuk" : "Incoming Orders"} />
      {orders.length ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    <StatusBadge status={order.status} />
                    <span className="text-xs font-bold text-stone-500">{formatDate(order.createdAt, locale)}</span>
                  </div>
                  <Link className="font-black text-stone-950" href={withLocale(locale, `/seller/orders/${order.id}`)}>
                    #{order.id.slice(-8)} · {order.buyer.name}
                  </Link>
                  <p className="mt-1 text-sm text-stone-600">{order.items.length} item · {formatCurrency(order.total)}</p>
                </div>
                <form action={updateSellerOrderStatus} className="flex flex-wrap gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="orderId" value={order.id} />
                  <select className="form-select w-44" name="status" defaultValue={order.status}>
                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                  <button className="btn-secondary" type="submit">{dict.common.save}</button>
                </form>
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
