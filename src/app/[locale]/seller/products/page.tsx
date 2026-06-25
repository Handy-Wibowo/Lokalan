import Link from "next/link";
import { deleteSellerProduct } from "@/features/seller/actions";
import { RoleShell } from "@/components/role-shell";
import { Card, EmptyState, SectionHeader, VerificationBadge } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function SellerProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["SELLER"]);
  const seller = await prisma.seller.findUnique({ where: { userId: user.id } });
  if (!seller) return null;
  const products = await prisma.product.findMany({
    where: { sellerId: seller.id, isActive: true },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <RoleShell locale={locale} role="seller">
      <SectionHeader
        title={locale === "id" ? "Produk Seller" : "Seller Products"}
        action={<Link className="btn-primary" href={withLocale(locale, "/seller/products/new")}>{locale === "id" ? "Tambah Produk" : "Add Product"}</Link>}
      />
      {products.length ? (
        <div className="space-y-4">
          {products.map((product) => (
            <Card key={product.id} className="p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    <VerificationBadge status={product.verificationStatus} locale={locale} />
                  </div>
                  <h2 className="font-black text-stone-950">{localize(locale, product, "name")}</h2>
                  <p className="mt-1 text-sm text-stone-600">{localize(locale, product.category, "name")} · {formatCurrency(product.price, locale)} · {dict.common.stock}: {product.stock}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link className="btn-secondary" href={withLocale(locale, `/seller/products/${product.id}/edit`)}>{dict.common.edit}</Link>
                  <form action={deleteSellerProduct}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="productId" value={product.id} />
                    <button className="btn-secondary" type="submit">{dict.common.delete}</button>
                  </form>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </RoleShell>
  );
}
