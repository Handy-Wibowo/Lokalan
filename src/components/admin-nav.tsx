"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  CircleDollarSign,
  LayoutDashboard,
  ListTree,
  MessageSquareText,
  PackageCheck,
  RotateCcw,
  Store,
  Users,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";

export function AdminNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/admin/dashboard", "Dashboard", LayoutDashboard],
    ["/admin/users", locale === "id" ? "Pengguna" : "Users", Users],
    ["/admin/sellers", "Sellers", Store],
    ["/admin/products", locale === "id" ? "Produk" : "Products", Boxes],
    ["/admin/categories", locale === "id" ? "Kategori" : "Categories", ListTree],
    ["/admin/orders", locale === "id" ? "Pesanan" : "Orders", PackageCheck],
    ["/admin/reviews", locale === "id" ? "Ulasan" : "Reviews", MessageSquareText],
    ["/admin/refunds", locale === "id" ? "Refund" : "Refunds", RotateCcw],
    ["/admin/commissions", locale === "id" ? "Komisi" : "Commissions", CircleDollarSign],
    ["/admin/reports", locale === "id" ? "Laporan" : "Reports", ChartNoAxesCombined],
  ] as const;

  return (
    <nav aria-label={locale === "id" ? "Navigasi admin" : "Admin navigation"}>
      <div className={`role-nav-mobile ${open ? "is-open" : ""}`}>
        <button
          className="role-nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="admin-navigation-links"
          onClick={() => setOpen((current) => !current)}
        >
          <span className="inline-flex items-center gap-2">
            <BadgeCheck className="size-4" aria-hidden />
            {locale === "id" ? "Menu Admin" : "Admin Menu"}
          </span>
          <ChevronDown className="size-4" aria-hidden />
        </button>
        <div id="admin-navigation-links" className="role-nav-links" onClick={() => setOpen(false)}>
          {links.map(([href, label, Icon]) => {
            const localizedHref = withLocale(locale, href);
            const active = pathname === localizedHref || pathname.startsWith(`${localizedHref}/`);
            return (
              <Link
                key={href}
                className="role-nav-link"
                href={localizedHref}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
