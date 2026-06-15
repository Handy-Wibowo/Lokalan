import { verifySeller } from "@/features/admin/actions";
import { RoleShell } from "@/components/role-shell";
import { Card, SectionHeader, VerificationBadge } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminSellersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const sellers = await prisma.seller.findMany({ include: { user: true }, orderBy: { createdAt: "desc" } });
  return (
    <RoleShell locale={locale} role="admin">
      <SectionHeader title={locale === "id" ? "Verifikasi Seller" : "Seller Verification"} />
      <div className="space-y-4">
        {sellers.map((seller) => (
          <div key={seller.id} data-seller-id={seller.id}>
            <Card className="p-5">
              <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2"><VerificationBadge status={seller.verificationStatus} locale={locale} /></div>
                  <h2 className="font-black text-stone-950">{seller.storeName}</h2>
                  <p className="mt-1 text-sm text-stone-600">{seller.artisanName} · {seller.location} · {seller.user.email}</p>
                  <p className="mt-2 text-sm leading-6 text-stone-700">{localize(locale, seller, "description")}</p>
                </div>
                <form action={verifySeller} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="sellerId" value={seller.id} />
                  <select className="form-select" name="status" defaultValue={seller.verificationStatus}>
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                  <input className="form-input" name="notes" placeholder="Notes" />
                  <button className="btn-secondary" type="submit">{dict.common.save}</button>
                </form>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </RoleShell>
  );
}
