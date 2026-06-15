import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin-nav";
import { BrandLogo } from "@/components/brand-logo";
import { SellerNav } from "@/components/seller-nav";
import type { Locale } from "@/lib/i18n";

export function RoleShell({
  children,
  locale,
  role,
}: {
  children: ReactNode;
  locale: Locale;
  role: "admin" | "seller";
}) {
  return (
    <div className="role-shell">
      <aside className="role-sidebar">
        <div className="role-sidebar-brand">
          <BrandLogo />
          <p className="mt-3 text-xs font-semibold text-stone-500">
            {role === "admin"
              ? locale === "id"
                ? "Operasional marketplace"
                : "Marketplace operations"
              : locale === "id"
                ? "Ruang kerja seller"
                : "Seller workspace"}
          </p>
        </div>
        {role === "admin" ? <AdminNav locale={locale} /> : <SellerNav locale={locale} />}
      </aside>
      <main id="main-content" tabIndex={-1} className="role-content">
        {children}
      </main>
    </div>
  );
}
