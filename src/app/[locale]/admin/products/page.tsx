import { verifyProduct } from "@/features/admin/actions";
import { RoleShell } from "@/components/role-shell";
import { Card, SectionHeader, VerificationBadge } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { seller: true, category: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <RoleShell locale={locale} role="admin">
      <SectionHeader title={locale === "id" ? "Verifikasi Produk" : "Product Verification"} />
      <div className="space-y-4">
        {products.map((product) => (
          <Card key={product.id} className="p-5">
            <div className="grid gap-4 lg:grid-cols-[1fr_520px]">
              <div>
                <div className="mb-2 flex flex-wrap gap-2"><VerificationBadge status={product.verificationStatus} locale={locale} /></div>
                <h2 className="font-black text-stone-950">{localize(locale, product, "name")}</h2>
                <p className="mt-1 text-sm text-stone-600">
                  {product.seller.storeName} · {localize(locale, product.category, "name")} · {formatCurrency(product.price, locale)}
                </p>
                <p className="mt-2 text-sm leading-6 text-stone-700">{localize(locale, product, "culturalStory")}</p>
              </div>
              <form action={verifyProduct} className="grid gap-3">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="productId" value={product.id} />
                <div className="grid gap-2 md:grid-cols-[1fr_auto]">
                  <select className="form-select" name="status" defaultValue={product.verificationStatus}>
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                  <button className="btn-secondary" type="submit">{dict.common.save}</button>
                </div>
                <div className="flex flex-wrap gap-3 text-sm font-bold text-stone-700">
                  <label className="flex items-center gap-2"><input type="checkbox" name="isVerifiedProduct" defaultChecked={product.isVerifiedProduct} /> Verified Product</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="isHandmade" defaultChecked={product.isHandmade} /> Handmade</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="isLocalProduct" defaultChecked={product.isLocalProduct} /> Local Product</label>
                </div>
                <input className="form-input" name="notes" placeholder="Notes" />
              </form>
            </div>
          </Card>
        ))}
      </div>
    </RoleShell>
  );
}
