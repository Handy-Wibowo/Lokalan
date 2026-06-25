import { RoleShell } from "@/components/role-shell";
import { Card, SectionHeader, StatusBadge } from "@/components/ui";
import {
  shippingOptionLabel,
  shippingScopeLabel,
} from "@/lib/checkout-options";
import { formatCurrency, formatDate } from "@/lib/format";
import { getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  await requireUser(locale, ["ADMIN"]);
  const orders = await prisma.order.findMany({
    include: { buyer: true, seller: true, refundRequests: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <RoleShell locale={locale} role="admin">
      <SectionHeader title={locale === "id" ? "Kelola Pesanan" : "Manage Orders"} />
      <div className="space-y-3">
        {orders.map((order) => (
          <Card key={order.id} className="p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-2 flex gap-2"><StatusBadge status={order.status} locale={locale} /></div>
                <p className="font-black">#{order.id.slice(-8)} · {order.buyer.name} → {order.seller.storeName}</p>
                <p className="text-sm text-stone-600">{formatDate(order.createdAt, locale)}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {shippingScopeLabel(order.shippingScope, locale)} ·{" "}
                  {order.shippingCountry} ·{" "}
                  {shippingOptionLabel(order.shippingOption, locale)}
                </p>
                {order.trackingNumber ? (
                  <p className="mt-1 text-sm text-stone-600">
                    {locale === "id" ? "Resi mock" : "Mock tracking"}: {order.trackingNumber}
                  </p>
                ) : null}
                {order.refundRequests.length ? (
                  <p className="mt-1 text-sm font-bold text-amber-700">
                    {locale === "id" ? "Memiliki pengajuan refund" : "Has a refund request"}
                  </p>
                ) : null}
              </div>
              <strong className="text-emerald-800">{formatCurrency(order.total, locale)}</strong>
            </div>
          </Card>
        ))}
      </div>
    </RoleShell>
  );
}
