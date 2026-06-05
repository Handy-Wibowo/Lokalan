import { registerSeller } from "@/features/auth/actions";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams } from "@/lib/i18n";

export default async function SellerRegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);

  return (
    <PageShell className="max-w-3xl">
      <SectionHeader
        title={dict.auth.sellerRegister}
        description={
          locale === "id"
            ? "Seller baru akan berstatus menunggu verifikasi admin."
            : "New sellers will remain pending until admin verification."
        }
      />
      <Card className="p-6">
        <form action={registerSeller} className="grid gap-4 md:grid-cols-2">
          <input type="hidden" name="locale" value={locale} />
          <label className="form-label">
            {dict.auth.name}
            <input className="form-input" name="name" required />
          </label>
          <label className="form-label">
            {dict.auth.email}
            <input className="form-input" type="email" name="email" required />
          </label>
          <label className="form-label">
            {dict.auth.password}
            <input className="form-input" type="password" name="password" minLength={8} required />
          </label>
          <label className="form-label">
            {locale === "id" ? "Nama Toko" : "Store Name"}
            <input className="form-input" name="storeName" required />
          </label>
          <label className="form-label">
            {locale === "id" ? "Nama Perajin/UMKM" : "Artisan/UMKM Name"}
            <input className="form-input" name="artisanName" required />
          </label>
          <label className="form-label">
            {locale === "id" ? "Lokasi" : "Location"}
            <input className="form-input" name="location" required />
          </label>
          <label className="form-label md:col-span-2">
            {dict.common.origin}
            <input className="form-input" name="originRegion" required />
          </label>
          <label className="form-label">
            Deskripsi Indonesia
            <textarea className="form-textarea" name="descriptionId" required />
          </label>
          <label className="form-label">
            English Description
            <textarea className="form-textarea" name="descriptionEn" required />
          </label>
          <button className="btn-primary md:col-span-2" type="submit">
            {dict.nav.register}
          </button>
        </form>
      </Card>
    </PageShell>
  );
}
