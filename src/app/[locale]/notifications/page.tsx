import type { Metadata } from "next";
import Link from "next/link";
import { Bell, ChevronRight } from "lucide-react";
import { Badge, Card, EmptyState, PageShell, SectionHeader } from "@/components/ui";
import { getLocaleFromParams } from "@/lib/i18n";
import { localizedMetadata } from "@/lib/metadata";
import { getNotificationsForUser } from "@/lib/notifications";
import { requireUser } from "@/lib/permissions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await getLocaleFromParams(params);
  return localizedMetadata({
    locale,
    title: locale === "id" ? "Notifikasi Lokal" : "Local Notifications",
    description:
      locale === "id"
        ? "Pembaruan lokal Lokalan berdasarkan data transaksi dan verifikasi demo."
        : "Local Lokalan updates based on demo transaction and verification data.",
    path: "/notifications",
  });
}

export default async function NotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const user = await requireUser(locale);
  const notifications = await getNotificationsForUser(user, locale);

  return (
    <PageShell>
      <SectionHeader
        eyebrow={locale === "id" ? `Role: ${user.role}` : `Role: ${user.role}`}
        title={locale === "id" ? "Notifikasi Lokal" : "Local Notifications"}
        description={
          locale === "id"
            ? "Dihitung langsung dari data demo. Tidak ada email, push notification, atau status dibaca permanen."
            : "Calculated directly from demo data. There is no email, push notification, or permanent read state."
        }
      />

      {notifications.length ? (
        <div className="grid gap-4" data-testid="notification-list">
          {notifications.map((notification) => (
            <Card key={notification.id} className="p-5" >
              <Link
                href={notification.href}
                className="flex items-start justify-between gap-4"
                data-notification-id={notification.id}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-stone-100 text-emerald-800">
                    <Bell className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <div className="mb-2">
                      <Badge tone={notification.tone}>{user.role}</Badge>
                    </div>
                    <h2 className="font-black text-stone-950">{notification.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-stone-600">
                      {notification.description}
                    </p>
                  </div>
                </div>
                <ChevronRight className="mt-2 size-5 shrink-0 text-stone-400" aria-hidden />
              </Link>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          message={
            locale === "id"
              ? "Tidak ada tindakan aktif untuk role ini."
              : "There are no active items for this role."
          }
        />
      )}
    </PageShell>
  );
}
