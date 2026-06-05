import { AdminNav } from "@/components/admin-nav";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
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
        description={locale === "id" ? "MVP menampilkan ulasan; aksi moderasi penuh direncanakan Milestone 2." : "MVP displays reviews; full moderation actions are planned for Milestone 2."}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <Card key={review.id} className="p-5">
            <p className="font-black text-amber-600">{"★".repeat(review.rating)}</p>
            <p className="mt-2 font-bold">{localize(locale, review.product, "name")}</p>
            <p className="mt-2 text-sm leading-6 text-stone-700">{review.comment}</p>
            <p className="mt-3 text-xs font-bold text-stone-500">{review.buyer.name} · {review.moderationStatus}</p>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
