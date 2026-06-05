import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageShell, SectionHeader, StatusBadge } from "@/components/ui";
import { formatCurrency, formatDate, orderStatusLabel } from "@/lib/format";
import { getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const user = await requireUser(locale, ["BUYER"]);
  const order = await prisma.order.findFirst({
    where: { id: route.id, buyerId: user.id },
    include: {
      seller: true,
      items: { include: { product: true } },
      transaction: true,
      commission: true,
      statusHistory: { orderBy: { createdAt: "asc" }, include: { changedBy: true } },
    },
  });
  if (!order) notFound();

  return (
    <PageShell>
      <SectionHeader
        title={`${locale === "id" ? "Pesanan" : "Order"} #${order.id.slice(-8)}`}
        action={
          <Link href={withLocale(locale, `/orders/${order.id}/invoice`)} className="btn-secondary">
            Invoice
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card className="p-5">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <span className="text-sm font-bold text-stone-600">
                {orderStatusLabel(order.status, locale)}
              </span>
            </div>
            <h2 className="font-black text-stone-950">
              {locale === "id" ? "Item Pesanan" : "Order Items"}
            </h2>
            <div className="mt-4 divide-y divide-stone-200">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4">
                  {item.productImageUrl ? (
                    <img src={item.productImageUrl} alt={localize(locale, item.product, "name")} className="size-20 rounded-lg object-cover" />
                  ) : null}
                  <div className="flex-1">
                    <p className="font-bold text-stone-950">{localize(locale, item.product, "name")}</p>
                    <p className="text-sm text-stone-600">{item.quantity} x {formatCurrency(item.unitPrice)}</p>
                  </div>
                  <strong>{formatCurrency(item.total)}</strong>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-black text-stone-950">
              {locale === "id" ? "Riwayat Status" : "Status History"}
            </h2>
            <div className="mt-4 space-y-3">
              {order.statusHistory.map((history) => (
                <div key={history.id} className="rounded-lg bg-stone-50 p-3 text-sm">
                  <p className="font-black text-stone-950">
                    {orderStatusLabel(history.toStatus, locale)}
                  </p>
                  <p className="text-stone-600">{history.note}</p>
                  <p className="mt-1 text-xs font-semibold text-stone-500">
                    {formatDate(history.createdAt, locale)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="h-fit p-5">
          <h2 className="text-lg font-black text-stone-950">{locale === "id" ? "Ringkasan" : "Summary"}</h2>
          <div className="mt-4 space-y-3 text-sm">
            <p><strong>{locale === "id" ? "Seller" : "Seller"}:</strong> {order.seller.storeName}</p>
            <p><strong>{locale === "id" ? "Alamat" : "Address"}:</strong> {order.shippingAddress}, {order.shippingCity}</p>
            <p><strong>{locale === "id" ? "Pengiriman" : "Shipping"}:</strong> {order.shippingOption}</p>
            <p><strong>{locale === "id" ? "Pembayaran" : "Payment"}:</strong> {order.transaction?.paymentMethod}</p>
            <div className="border-t border-stone-200 pt-3">
              <div className="flex justify-between"><span>Subtotal</span><strong>{formatCurrency(order.subtotal)}</strong></div>
              <div className="flex justify-between"><span>Shipping</span><strong>{formatCurrency(order.shippingFee)}</strong></div>
              <div className="flex justify-between"><span>Discount</span><strong>-{formatCurrency(order.discount)}</strong></div>
              <div className="mt-2 flex justify-between text-base"><span>Total</span><strong>{formatCurrency(order.total)}</strong></div>
            </div>
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
