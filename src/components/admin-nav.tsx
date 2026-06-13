import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";

export function AdminNav({ locale }: { locale: Locale }) {
  const links = [
    ["/admin/dashboard", "Dashboard"],
    ["/admin/users", locale === "id" ? "Pengguna" : "Users"],
    ["/admin/sellers", "Sellers"],
    ["/admin/products", locale === "id" ? "Produk" : "Products"],
    ["/admin/categories", locale === "id" ? "Kategori" : "Categories"],
    ["/admin/orders", locale === "id" ? "Pesanan" : "Orders"],
    ["/admin/reviews", locale === "id" ? "Ulasan" : "Reviews"],
    ["/admin/refunds", locale === "id" ? "Refund" : "Refunds"],
    ["/admin/commissions", locale === "id" ? "Komisi" : "Commissions"],
    ["/admin/reports", locale === "id" ? "Laporan" : "Reports"],
  ];
  return (
    <nav
      className="mb-6 overflow-x-auto pb-2"
      aria-label={locale === "id" ? "Navigasi admin" : "Admin navigation"}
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
