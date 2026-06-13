import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";

export function SellerNav({ locale }: { locale: Locale }) {
  const links = [
    ["/seller/dashboard", locale === "id" ? "Dashboard" : "Dashboard"],
    ["/seller/profile", locale === "id" ? "Profil" : "Profile"],
    ["/seller/products", locale === "id" ? "Produk" : "Products"],
    ["/seller/orders", locale === "id" ? "Pesanan" : "Orders"],
    ["/seller/reviews", locale === "id" ? "Ulasan" : "Reviews"],
    ["/seller/reports", locale === "id" ? "Laporan" : "Reports"],
  ];
  return (
    <nav
      className="mb-6 overflow-x-auto pb-2"
      aria-label={locale === "id" ? "Navigasi seller" : "Seller navigation"}
    >
      <div className="flex w-max gap-2">
        {links.map(([href, label]) => (
          <Link key={href} className="btn-secondary whitespace-nowrap" href={withLocale(locale, href)}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
