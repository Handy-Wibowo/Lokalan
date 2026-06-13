import { AdminAnalyticsView } from "@/components/analytics";
import { AdminNav } from "@/components/admin-nav";
import { PageShell } from "@/components/ui";
import { parseAnalyticsFilters } from "@/lib/analytics";
import { getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";

export default async function AdminReportsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getLocaleFromParams(params);
  await requireUser(locale, ["ADMIN"]);
  const filters = parseAnalyticsFilters(await searchParams);
  return (
    <PageShell>
      <AdminNav locale={locale} />
      <AdminAnalyticsView
        locale={locale}
        filters={filters}
        basePath="/admin/reports"
        title={locale === "id" ? "Laporan Marketplace" : "Marketplace Reports"}
      />
    </PageShell>
  );
}
