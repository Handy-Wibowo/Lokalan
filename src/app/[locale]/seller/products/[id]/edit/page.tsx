import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product-form";
import { SellerNav } from "@/components/seller-nav";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const route = await params;
  const locale = await getLocaleFromParams(Promise.resolve({ locale: route.locale }));
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  const [categories, product] = await Promise.all([
    prisma.category.findMany({ orderBy: { nameEn: "asc" } }),
    prisma.product.findFirst({
      where: { id: route.id, sellerId: seller?.id },
      include: { images: true },
    }),
  ]);
  if (!product) notFound();

  return (
    <PageShell>
      <SellerNav locale={locale} />
      <SectionHeader title={`${locale === "id" ? "Edit" : "Edit"} ${localize(locale, product, "name")}`} />
      <Card className="p-6">
        <ProductForm locale={locale} categories={categories} product={product} />
      </Card>
    </PageShell>
  );
}
