import { RoleShell } from "@/components/role-shell";
import { SubmitButton } from "@/components/submit-button";
import { Badge, Card, EmptyState, SectionHeader } from "@/components/ui";
import { updateRefundStatus } from "@/features/admin/actions";
import { formatCurrency, formatDate, refundStatusLabel } from "@/lib/format";
import { getDictionary, getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminRefundsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const refunds = await prisma.refundRequest.findMany({
    include: {
      buyer: true,
      reviewedBy: true,
      order: {
        include: {
          seller: true,
          transaction: true,
          commission: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <RoleShell locale={locale} role="admin">
      <SectionHeader
        title={locale === "id" ? "Kelola Refund Mock" : "Manage Mock Refunds"}
        description={dict.postPurchase.refundNotice}
      />
      {refunds.length ? (
        <div className="space-y-4">
          {refunds.map((refund) => (
            <div key={refund.id} data-refund-id={refund.id}>
            <Card className="p-5">
              <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        refund.status === "RESOLVED"
                          ? "emerald"
                          : refund.status === "REJECTED"
                            ? "rose"
                            : "amber"
                      }
                    >
                      {refundStatusLabel(refund.status, locale)}
                    </Badge>
                    <span className="text-xs font-bold text-stone-500">
                      {formatDate(refund.createdAt, locale)}
                    </span>
                  </div>
                  <p className="mt-3 font-black text-stone-950">
                    #{refund.orderId.slice(-8)} · {refund.buyer.name} → {refund.order.seller.storeName}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-stone-700">{refund.reason}</p>
                  <div className="mt-3 text-sm text-stone-600">
                    <p>{locale === "id" ? "Nilai pesanan" : "Order value"}: {formatCurrency(refund.order.total, locale)}</p>
                    <p>{locale === "id" ? "Transaksi" : "Transaction"}: {refund.order.transaction?.status ?? "-"}</p>
                    <p>{locale === "id" ? "Komisi" : "Commission"}: {formatCurrency(refund.order.commission?.amount ?? 0, locale)}</p>
                  </div>
                  {refund.adminNote ? (
                    <p className="mt-3 rounded-lg bg-stone-50 p-3 text-sm text-stone-700">
                      <strong>{dict.postPurchase.adminNote}:</strong> {refund.adminNote}
                    </p>
                  ) : null}
                </div>
                {!["RESOLVED", "REJECTED"].includes(refund.status) ? (
                  <form action={updateRefundStatus} className="space-y-3">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="refundId" value={refund.id} />
                    <select
                      className="form-select"
                      name="status"
                      defaultValue={refund.status === "OPEN" ? "REVIEWING" : "RESOLVED"}
                      aria-label={locale === "id" ? "Status refund" : "Refund status"}
                    >
                      {refund.status === "OPEN" ? (
                        <option value="REVIEWING">{locale === "id" ? "Tinjau" : "Review"}</option>
                      ) : (
                        <option value="RESOLVED">{locale === "id" ? "Selesaikan mock" : "Resolve mock"}</option>
                      )}
                      <option value="REJECTED">{locale === "id" ? "Tolak" : "Reject"}</option>
                    </select>
                    <textarea
                      className="form-textarea"
                      name="adminNote"
                      maxLength={1000}
                      placeholder={dict.postPurchase.adminNote}
                      aria-label={dict.postPurchase.adminNote}
                    />
                    <SubmitButton className="btn-primary" pendingLabel={dict.common.saving}>{dict.common.save}</SubmitButton>
                  </form>
                ) : null}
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
