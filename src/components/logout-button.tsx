"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import type { Locale } from "@/lib/i18n";

export function LogoutButton({
  label,
  locale,
}: {
  label: string;
  locale: Locale;
}) {
  async function handleLogout() {
    const homeUrl = `${window.location.origin}/${locale}`;

    await signOut({
      redirect: false,
      callbackUrl: homeUrl,
    });

    window.location.assign(homeUrl);
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 hover:border-emerald-700 hover:text-emerald-800"
    >
      <LogOut className="size-4" aria-hidden />
      {label}
    </button>
  );
}
