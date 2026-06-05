import { updateCommissionRate } from "@/features/admin/actions";
import { AdminNav } from "@/components/admin-nav";
import { Card, PageShell, SectionHeader, StatCard } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminCommissionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  await requireUser(locale, ["ADMIN"]);
  const [setting, commission] = await Promise.all([
    prisma.commissionSetting.findUnique({ where: { name: "default" } }),
    prisma.commission.aggregate({ _sum: { amount: true } }),
  ]);
  return (
    <PageShell>
      <AdminNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Komisi Transaksi" : "Transaction Commission"} />
      <div className="grid gap-6 md:grid-cols-2">
        <StatCard label={locale === "id" ? "Total Komisi" : "Total Commission"} value={formatCurrency(commission._sum.amount ?? 0)} />
        <Card className="p-5">
          <h2 className="font-black text-stone-950">{locale === "id" ? "Rate Default" : "Default Rate"}</h2>
          <form action={updateCommissionRate} className="mt-4 flex gap-2">
            <input type="hidden" name="locale" value={locale} />
            <input className="form-input" type="number" step="0.1" min="0" max="50" name="ratePercent" defaultValue={setting?.ratePercent ?? 10} />
            <button className="btn-secondary" type="submit">Save</button>
          </form>
        </Card>
      </div>
    </PageShell>
  );
}
