import Link from "next/link";
import { updateSellerOrderStatus } from "@/features/seller/actions";
import { RoleShell } from "@/components/role-shell";
import { SubmitButton } from "@/components/submit-button";
import { Card, EmptyState, SectionHeader, StatusBadge } from "@/components/ui";
import { shippingScopeLabel } from "@/lib/checkout-options";
import { formatCurrency, formatDate } from "@/lib/format";
import { getDictionary, getLocaleFromParams, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const nextStatuses = {
  PAID: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED"],
} as const;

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
    <RoleShell locale={locale} role="seller">
      <SectionHeader title={locale === "id" ? "Pesanan Masuk" : "Incoming Orders"} />
      {orders.length ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} data-order-id={order.id}>
            <Card className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    <StatusBadge status={order.status} locale={locale} />
                    <span className="text-xs font-bold text-stone-500">{formatDate(order.createdAt, locale)}</span>
                  </div>
                  <Link className="font-black text-stone-950" href={withLocale(locale, `/seller/orders/${order.id}`)}>
                    #{order.id.slice(-8)} · {order.buyer.name}
                  </Link>
                  <p className="mt-1 text-sm text-stone-600">{order.items.length} item · {formatCurrency(order.total, locale)}</p>
                  <p className="mt-1 text-xs font-semibold text-stone-500">
                    {shippingScopeLabel(order.shippingScope, locale)} ·{" "}
                    {order.shippingCountry}
                  </p>
                  {order.trackingNumber ? (
                    <p className="mt-1 text-sm font-semibold text-emerald-800">
                      {locale === "id" ? "Resi mock" : "Mock tracking"}: {order.trackingNumber}
                    </p>
                  ) : null}
                </div>
                {nextStatuses[order.status as keyof typeof nextStatuses]?.length ? <form action={updateSellerOrderStatus} className="flex flex-wrap gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="orderId" value={order.id} />
                  <select
                    className="form-select w-44"
                    name="status"
                    aria-label={locale === "id" ? "Status pesanan berikutnya" : "Next order status"}
                  >
                    {nextStatuses[order.status as keyof typeof nextStatuses].map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                  {order.status === "PROCESSING" ? (
                    <input
                      className="form-input w-52"
                      name="trackingNumber"
                      minLength={6}
                      maxLength={40}
                      placeholder={locale === "id" ? "Resi jika dikirim" : "Tracking when shipped"}
                      aria-label={locale === "id" ? "Nomor resi mock" : "Mock tracking number"}
                    />
                  ) : null}
                  <SubmitButton className="btn-secondary" pendingLabel={dict.common.saving}>{dict.common.save}</SubmitButton>
                </form> : null}
              </div>
            </Card>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </RoleShell>
  );
}
