import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { getSession } from "@/lib/auth";

export async function requireUser(locale: Locale, roles?: Role[]) {
  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/${locale}/login`);
  }

  if (roles?.length && !roles.includes(session.user.role)) {
    redirect(`/${locale}`);
  }

  return session.user;
}

export async function getOptionalUser() {
  const session = await getSession();
  return session?.user ?? null;
}
