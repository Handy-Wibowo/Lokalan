import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import {
  paymentOptionLabel,
  shippingOptionLabel,
  shippingScopeLabel,
} from "@/lib/checkout-options";
import { formatCurrency, formatDate } from "@/lib/format";
import { getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const user = await requireUser(locale, ["BUYER"]);
  const order = await prisma.order.findFirst({
    where: { id: route.id, buyerId: user.id },
    include: { seller: true, items: { include: { product: true } }, transaction: true, commission: true },
  });
  if (!order) notFound();

  return (
    <PageShell className="max-w-4xl">
      <SectionHeader
        title={`Invoice #${order.id.slice(-8)}`}
        action={<Link href={withLocale(locale, `/orders/${order.id}`)} className="btn-secondary">Back</Link>}
      />
      <Card className="p-6">
        <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:justify-between">
          <div>
            <h2 className="text-2xl font-black text-stone-950">Lokalan</h2>
            <p className="text-sm text-stone-600">Mock invoice for MVP demo.</p>
          </div>
          <div className="text-sm text-stone-600 md:text-right">
            <p>{formatDate(order.createdAt, locale)}</p>
            <p>{order.transaction?.mockReference}</p>
          </div>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <h3 className="font-black text-stone-950">Buyer</h3>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              {order.shippingName}
              <br />
              {order.shippingAddress}
              <br />
              {order.shippingCity}, {order.shippingRegion}{" "}
              {order.shippingPostalCode}
              <br />
              {order.shippingCountry}
            </p>
          </div>
          <div>
            <h3 className="font-black text-stone-950">Seller</h3>
            <p className="mt-2 text-sm leading-6 text-stone-600">{order.seller.storeName}<br />{order.seller.location}</p>
          </div>
        </div>
        <div className="mt-5 grid gap-2 rounded-lg bg-stone-50 p-4 text-sm text-stone-700 md:grid-cols-3">
          <p>
            <strong>{locale === "id" ? "Tujuan" : "Destination"}:</strong>{" "}
            {shippingScopeLabel(order.shippingScope, locale)}
          </p>
          <p>
            <strong>{locale === "id" ? "Kurir" : "Carrier"}:</strong>{" "}
            {shippingOptionLabel(order.shippingOption, locale)}
          </p>
          <p>
            <strong>{locale === "id" ? "Pembayaran" : "Payment"}:</strong>{" "}
            {paymentOptionLabel(order.transaction?.paymentMethod, locale)}
          </p>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-stone-500">
              <tr>
                <th className="py-3">Item</th>
                <th className="py-3">Qty</th>
                <th className="py-3">Price</th>
                <th className="py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-semibold">{localize(locale, item.product, "name")}</td>
                  <td className="py-3">{item.quantity}</td>
                  <td className="py-3">{formatCurrency(item.unitPrice, locale)}</td>
                  <td className="py-3 text-right font-bold">{formatCurrency(item.total, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 ml-auto max-w-sm space-y-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><strong>{formatCurrency(order.subtotal, locale)}</strong></div>
          <div className="flex justify-between"><span>Shipping</span><strong>{formatCurrency(order.shippingFee, locale)}</strong></div>
          <div className="flex justify-between"><span>Discount</span><strong>-{formatCurrency(order.discount, locale)}</strong></div>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-base"><span>Total</span><strong>{formatCurrency(order.total, locale)}</strong></div>
        </div>
        {locale === "en" ? (
          <p className="mt-5 text-xs leading-5 text-stone-500">
            USD values are display conversions using the fixed academic rate of
            IDR 17,500 per USD. Stored transaction values remain in IDR.
          </p>
        ) : null}
      </Card>
    </PageShell>
  );
}
