import { AdminNav } from "@/components/admin-nav";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { getLocaleFromParams } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminUsersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  await requireUser(locale, ["ADMIN"]);
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <PageShell>
      <AdminNav locale={locale} />
      <SectionHeader title={locale === "id" ? "Kelola Pengguna" : "Manage Users"} />
      <Card className="overflow-x-auto p-4">
        <table className="w-full text-left text-sm">
          <thead className="text-stone-500"><tr><th className="py-3">Name</th><th>Email</th><th>Role</th><th>Created</th></tr></thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((user) => (
              <tr key={user.id}><td className="py-3 font-bold">{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{formatDate(user.createdAt, locale)}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </PageShell>
  );
}
