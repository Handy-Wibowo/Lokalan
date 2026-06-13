import { SellerNav } from "@/components/seller-nav";
import { Card, EmptyState, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function SellerReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  const reviews = await prisma.review.findMany({
    where: {
      moderationStatus: "APPROVED",
      product: { sellerId: seller?.id },
    },
    include: { buyer: true, product: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Ulasan Produk" : "Product Reviews"} />
      {reviews.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review.id} className="p-5">
              <p className="font-black text-amber-600">{"★".repeat(review.rating)}</p>
              <p className="mt-2 font-bold">{localize(locale, review.product, "name")}</p>
              <p className="mt-2 text-sm leading-6 text-stone-700">{review.comment}</p>
              <p className="mt-3 text-xs font-bold text-stone-500">{review.buyer.name}</p>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </PageShell>
  );
}
