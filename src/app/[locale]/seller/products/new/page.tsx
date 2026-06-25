import { ProductForm } from "@/components/product-form";
import { RoleShell } from "@/components/role-shell";
import { Card, SectionHeader } from "@/components/ui";
import { getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function NewProductPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  await requireUser(locale, ["SELLER"]);
  const categories = await prisma.category.findMany({
    orderBy: { nameEn: "asc" },
    select: { id: true, nameId: true, nameEn: true },
  });
  return (
    <RoleShell locale={locale} role="seller">
      <SectionHeader title={locale === "id" ? "Tambah Produk" : "Add Product"} />
      <Card className="p-6">
        <ProductForm locale={locale} categories={categories} />
      </Card>
    </RoleShell>
  );
}
