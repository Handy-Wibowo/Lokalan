import { AdminAnalyticsView } from "@/components/analytics";
import { RoleShell } from "@/components/role-shell";
import { parseAnalyticsFilters } from "@/lib/analytics";
import { getDictionary, getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";

export default async function AdminDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  await requireUser(locale, ["ADMIN"]);
  const filters = parseAnalyticsFilters(await searchParams);

  return (
    <RoleShell locale={locale} role="admin">
      <AdminAnalyticsView
        locale={locale}
        filters={filters}
        basePath="/admin/dashboard"
        title={dict.dashboard.adminTitle}
      />
    </RoleShell>
  );
}
