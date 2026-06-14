import { AdminAnalyticsView } from "@/components/analytics";
import { RoleShell } from "@/components/role-shell";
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
    <RoleShell locale={locale} role="admin">
      <AdminAnalyticsView
        locale={locale}
        filters={filters}
        basePath="/admin/reports"
        title={locale === "id" ? "Laporan Marketplace" : "Marketplace Reports"}
      />
    </RoleShell>
  );
}
