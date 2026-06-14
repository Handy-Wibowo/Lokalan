"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  LayoutDashboard,
  MessageSquareText,
  PackageCheck,
  Store,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";

export function SellerNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/seller/dashboard", locale === "id" ? "Dashboard" : "Dashboard", LayoutDashboard],
    ["/seller/profile", locale === "id" ? "Profil Toko" : "Store Profile", Store],
    ["/seller/products", locale === "id" ? "Produk" : "Products", Boxes],
    ["/seller/orders", locale === "id" ? "Pesanan" : "Orders", PackageCheck],
    ["/seller/reviews", locale === "id" ? "Ulasan" : "Reviews", MessageSquareText],
    ["/seller/reports", locale === "id" ? "Laporan" : "Reports", ChartNoAxesCombined],
  ] as const;

  return (
    <nav aria-label={locale === "id" ? "Navigasi seller" : "Seller navigation"}>
      <div className={`role-nav-mobile ${open ? "is-open" : ""}`}>
        <button
          className="role-nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="seller-navigation-links"
          onClick={() => setOpen((current) => !current)}
        >
          {locale === "id" ? "Menu Seller" : "Seller Menu"}
          <ChevronDown className="size-4" aria-hidden />
        </button>
        <div id="seller-navigation-links" className="role-nav-links" onClick={() => setOpen(false)}>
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
