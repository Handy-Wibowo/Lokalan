import { AdminAnalyticsView } from "@/components/analytics";
import { AdminNav } from "@/components/admin-nav";
import { PageShell } from "@/components/ui";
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
    <PageShell>
      <AdminNav locale={locale} />
      <AdminAnalyticsView
        locale={locale}
        filters={filters}
        basePath="/admin/dashboard"
        title={dict.dashboard.adminTitle}
      />
    </PageShell>
  );
}
