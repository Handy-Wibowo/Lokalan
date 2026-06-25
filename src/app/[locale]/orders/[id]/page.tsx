import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { submitRefundRequest, submitReview } from "@/features/orders/actions";
import { Badge, Card, PageShell, SectionHeader, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import {
  formatCurrency,
  formatDate,
  orderStatusLabel,
  refundStatusLabel,
  reviewStatusLabel,
} from "@/lib/format";
import {
  paymentOptionLabel,
  shippingOptionLabel,
  shippingScopeLabel,
} from "@/lib/checkout-options";
import { getDictionary, getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["BUYER"]);
  const order = await prisma.order.findFirst({
    where: { id: route.id, buyerId: user.id },
    include: {
      seller: true,
      items: { include: { product: true, review: true } },
      transaction: true,
      commission: true,
      statusHistory: { orderBy: { createdAt: "asc" }, include: { changedBy: true } },
      refundRequests: { include: { reviewedBy: true } },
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
              <StatusBadge status={order.status} locale={locale} />
              <span className="text-sm font-bold text-stone-600">
                {orderStatusLabel(order.status, locale)}
              </span>
            </div>
            <h2 className="font-black text-stone-950">
              {locale === "id" ? "Item Pesanan" : "Order Items"}
            </h2>
            <div className="mt-4 divide-y divide-stone-200">
              {order.items.map((item) => (
                <div key={item.id} className="py-4">
                  <div className="flex gap-4">
                  {item.productImageUrl ? (
                    <Image src={item.productImageUrl} alt={localize(locale, item.product, "name")} width={80} height={80} className="size-20 rounded-lg object-cover" />
                  ) : null}
                  <div className="flex-1">
                    <p className="font-bold text-stone-950">{localize(locale, item.product, "name")}</p>
                    <p className="text-sm text-stone-600">{item.quantity} x {formatCurrency(item.unitPrice, locale)}</p>
                  </div>
                  <strong>{formatCurrency(item.total, locale)}</strong>
                  </div>
                  {item.review ? (
                    <div className="mt-4 rounded-lg bg-stone-50 p-4 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          tone={
                            item.review.moderationStatus === "APPROVED"
                              ? "emerald"
                              : item.review.moderationStatus === "REJECTED"
                                ? "rose"
                                : "amber"
                          }
                        >
                          {reviewStatusLabel(item.review.moderationStatus, locale)}
                        </Badge>
                        <span className="font-black text-amber-600">
                          {"★".repeat(item.review.rating)}
                        </span>
                      </div>
                      <p className="mt-2 text-stone-700">{item.review.comment}</p>
                    </div>
                  ) : order.status === "COMPLETED" ? (
                    <form action={submitReview} className="mt-4 space-y-3 rounded-lg border border-stone-200 p-4">
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="orderItemId" value={item.id} />
                      <p className="font-black text-stone-950">{dict.postPurchase.writeReview}</p>
                      <label className="block text-sm font-semibold text-stone-700">
                        {dict.common.rating}
                        <select className="form-select mt-1" name="rating" defaultValue="5" required aria-label={dict.common.rating}>
                          {[5, 4, 3, 2, 1].map((rating) => (
                            <option key={rating} value={rating}>{rating} / 5</option>
                          ))}
                        </select>
                      </label>
                      <textarea
                        className="form-textarea"
                        name="comment"
                        minLength={10}
                        maxLength={500}
                        placeholder={dict.postPurchase.reviewComment}
                        aria-label={dict.postPurchase.reviewComment}
                        required
                      />
                      <p className="text-xs text-stone-500">{dict.postPurchase.reviewPending}</p>
                      <SubmitButton className="btn-primary" pendingLabel={dict.common.processing}>{dict.postPurchase.submitReview}</SubmitButton>
                    </form>
                  ) : null}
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

          <Card className="p-5">
            <h2 className="font-black text-stone-950">{dict.postPurchase.refundTitle}</h2>
            {order.refundRequests[0] ? (
              <div className="mt-4 space-y-2 text-sm">
                <Badge
                  tone={
                    order.refundRequests[0].status === "RESOLVED"
                      ? "emerald"
                      : order.refundRequests[0].status === "REJECTED"
                        ? "rose"
                        : "amber"
                  }
                >
                  {refundStatusLabel(order.refundRequests[0].status, locale)}
                </Badge>
                <p className="leading-6 text-stone-700">{order.refundRequests[0].reason}</p>
                {order.refundRequests[0].adminNote ? (
                  <p className="rounded-lg bg-stone-50 p-3 text-stone-600">
                    <strong>{dict.postPurchase.adminNote}:</strong>{" "}
                    {order.refundRequests[0].adminNote}
                  </p>
                ) : null}
              </div>
            ) : ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"].includes(order.status) ? (
              <form action={submitRefundRequest} className="mt-4 space-y-3">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="orderId" value={order.id} />
                <textarea
                  className="form-textarea"
                  name="reason"
                  minLength={20}
                  maxLength={1000}
                  placeholder={dict.postPurchase.refundReason}
                  aria-label={dict.postPurchase.refundReason}
                  required
                />
                <p className="text-xs text-stone-500">{dict.postPurchase.refundNotice}</p>
                <SubmitButton className="btn-secondary" pendingLabel={dict.common.processing}>{dict.postPurchase.submitRefund}</SubmitButton>
              </form>
            ) : (
              <p className="mt-3 text-sm text-stone-600">{dict.common.empty}</p>
            )}
          </Card>
        </div>

        <Card className="h-fit p-5">
          <h2 className="text-lg font-black text-stone-950">{locale === "id" ? "Ringkasan" : "Summary"}</h2>
          <div className="mt-4 space-y-3 text-sm">
            <p><strong>{locale === "id" ? "Seller" : "Seller"}:</strong> {order.seller.storeName}</p>
            <p>
              <strong>{locale === "id" ? "Tujuan" : "Destination"}:</strong>{" "}
              {shippingScopeLabel(order.shippingScope, locale)}
            </p>
            <p>
              <strong>{locale === "id" ? "Alamat" : "Address"}:</strong>{" "}
              {order.shippingAddress}, {order.shippingCity},{" "}
              {order.shippingRegion} {order.shippingPostalCode},{" "}
              {order.shippingCountry}
            </p>
            <p>
              <strong>{locale === "id" ? "Pengiriman" : "Shipping"}:</strong>{" "}
              {shippingOptionLabel(order.shippingOption, locale)}
            </p>
            {order.trackingNumber ? (
              <p><strong>{dict.postPurchase.tracking}:</strong> {order.trackingNumber}</p>
            ) : null}
            <p>
              <strong>{locale === "id" ? "Pembayaran" : "Payment"}:</strong>{" "}
              {paymentOptionLabel(order.transaction?.paymentMethod, locale)}
            </p>
            <div className="border-t border-stone-200 pt-3">
              <div className="flex justify-between"><span>Subtotal</span><strong>{formatCurrency(order.subtotal, locale)}</strong></div>
              <div className="flex justify-between"><span>Shipping</span><strong>{formatCurrency(order.shippingFee, locale)}</strong></div>
              <div className="flex justify-between"><span>Discount</span><strong>-{formatCurrency(order.discount, locale)}</strong></div>
              <div className="mt-2 flex justify-between text-base"><span>Total</span><strong>{formatCurrency(order.total, locale)}</strong></div>
            </div>
            {locale === "en" ? (
              <p className="text-xs leading-5 text-stone-500">
                USD values use the fixed academic rate of IDR 17,500 per USD.
              </p>
            ) : null}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
