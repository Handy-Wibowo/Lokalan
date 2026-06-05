import { createCategory } from "@/features/admin/actions";
import { AdminNav } from "@/components/admin-nav";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminCategoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const categories = await prisma.category.findMany({ orderBy: { nameEn: "asc" } });
  return (
    <PageShell>
      <AdminNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Kelola Kategori" : "Manage Categories"} />
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-3">
          {categories.map((category) => (
            <Card key={category.id} className="p-4">
              <h2 className="font-black">{localize(locale, category, "name")}</h2>
              <p className="mt-1 text-sm text-stone-600">{localize(locale, category, "description")}</p>
            </Card>
          ))}
        </div>
        <Card className="h-fit p-5">
          <h2 className="mb-4 font-black text-stone-950">{locale === "id" ? "Tambah Kategori" : "Add Category"}</h2>
          <form action={createCategory} className="space-y-3">
            <input type="hidden" name="locale" value={locale} />
            <label className="form-label">Nama ID<input className="form-input" name="nameId" required /></label>
            <label className="form-label">Name EN<input className="form-input" name="nameEn" required /></label>
            <label className="form-label">Deskripsi ID<textarea className="form-textarea" name="descriptionId" required /></label>
            <label className="form-label">Description EN<textarea className="form-textarea" name="descriptionEn" required /></label>
            <label className="form-label">Image URL<input className="form-input" name="imageUrl" /></label>
            <button className="btn-primary w-full" type="submit">{dict.common.create}</button>
          </form>
        </Card>
      </div>
    </PageShell>
  );
}
