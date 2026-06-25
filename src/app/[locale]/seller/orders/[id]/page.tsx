import { notFound } from "next/navigation";
import { RoleShell } from "@/components/role-shell";
import { Card, SectionHeader, StatusBadge } from "@/components/ui";
import {
  shippingOptionLabel,
  shippingScopeLabel,
} from "@/lib/checkout-options";
import { formatCurrency, formatDate } from "@/lib/format";
import { getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function SellerOrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  const order = await prisma.order.findFirst({
    where: { id: route.id, sellerId: seller?.id },
    include: { buyer: true, items: { include: { product: true } }, statusHistory: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) notFound();

  return (
    <RoleShell locale={locale} role="seller">
      <SectionHeader title={`${locale === "id" ? "Pesanan" : "Order"} #${order.id.slice(-8)}`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-5">
          <StatusBadge status={order.status} locale={locale} />
          <div className="mt-4 divide-y divide-stone-200">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4 py-4">
                <div>
                  <p className="font-bold">{localize(locale, item.product, "name")}</p>
                  <p className="text-sm text-stone-600">{item.quantity} x {formatCurrency(item.unitPrice, locale)}</p>
                </div>
                <strong>{formatCurrency(item.total, locale)}</strong>
              </div>
            ))}
          </div>
        </Card>
        <Card className="h-fit p-5 text-sm leading-6">
          <h2 className="font-black text-stone-950">Buyer</h2>
          <p>{order.buyer.name}</p>
          <p>{order.shippingPhone}</p>
          <p>
            {shippingScopeLabel(order.shippingScope, locale)} ·{" "}
            {shippingOptionLabel(order.shippingOption, locale)}
          </p>
          <p>
            {order.shippingAddress}, {order.shippingCity},{" "}
            {order.shippingRegion} {order.shippingPostalCode},{" "}
            {order.shippingCountry}
          </p>
          {order.trackingNumber ? (
            <p className="mt-3 font-bold text-emerald-800">
              {locale === "id" ? "Resi mock" : "Mock tracking"}: {order.trackingNumber}
            </p>
          ) : null}
          <p className="mt-4 text-lg font-black text-emerald-800">{formatCurrency(order.total, locale)}</p>
          <h2 className="mt-5 font-black text-stone-950">History</h2>
          {order.statusHistory.map((history) => (
            <p key={history.id} className="mt-2 text-xs text-stone-600">
              {history.toStatus} · {formatDate(history.createdAt, locale)}
            </p>
          ))}
        </Card>
      </div>
    </RoleShell>
  );
}
