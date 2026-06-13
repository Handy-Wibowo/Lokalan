import { AdminNav } from "@/components/admin-nav";
import { SubmitButton } from "@/components/submit-button";
import { moderateReview } from "@/features/admin/actions";
import { Badge, Card, EmptyState, PageShell, SectionHeader } from "@/components/ui";
import { reviewStatusLabel } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const reviews = await prisma.review.findMany({
    include: { buyer: true, product: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <PageShell>
      <AdminNav locale={locale} />
      <SectionHeader
        title={locale === "id" ? "Moderasi Ulasan" : "Review Moderation"}
        description={locale === "id" ? "Setujui atau tolak ulasan sebelum tampil ke publik." : "Approve or reject reviews before they become public."}
      />
      {reviews.length ? <div className="grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <div key={review.id} data-review-id={review.id}>
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-black text-amber-600">{"★".repeat(review.rating)}</p>
              <Badge
                tone={
                  review.moderationStatus === "APPROVED"
                    ? "emerald"
                    : review.moderationStatus === "REJECTED"
                      ? "rose"
                      : "amber"
                }
              >
                {reviewStatusLabel(review.moderationStatus, locale)}
              </Badge>
            </div>
            <p className="mt-2 font-bold">{localize(locale, review.product, "name")}</p>
            <p className="mt-2 text-sm leading-6 text-stone-700">{review.comment}</p>
            <p className="mt-3 text-xs font-bold text-stone-500">{review.buyer.name} · {review.moderationStatus}</p>
            <form action={moderateReview} className="mt-4 flex gap-2">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="reviewId" value={review.id} />
              <select
                className="form-select flex-1"
                name="status"
                defaultValue={review.moderationStatus === "PENDING" ? "APPROVED" : review.moderationStatus}
                aria-label={locale === "id" ? "Status moderasi ulasan" : "Review moderation status"}
              >
                <option value="APPROVED">{locale === "id" ? "Setujui" : "Approve"}</option>
                <option value="REJECTED">{locale === "id" ? "Tolak" : "Reject"}</option>
              </select>
              <SubmitButton className="btn-secondary" pendingLabel={dict.common.saving}>{dict.common.save}</SubmitButton>
            </form>
          </Card>
          </div>
        ))}
      </div> : <EmptyState message={dict.common.empty} />}
    </PageShell>
  );
}
