import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";

export function SiteFooter({ locale }: { locale: Locale }) {
  return (
    <footer className="site-footer">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.3fr_.7fr_.7fr] lg:px-6 lg:py-16">
        <div>
          <BrandLogo inverse />
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/75">
            {locale === "id"
              ? "Marketplace bilingual untuk menemukan karya lokal, memahami asalnya, dan mengenal perajin di baliknya."
              : "A bilingual marketplace for discovering local craft, understanding its origins, and meeting the artisans behind it."}
          </p>
          <p className="mt-4 text-xs leading-5 text-white/65">
            {locale === "id"
              ? "Prototype akademik. Pembayaran, pengiriman, dan refund menggunakan simulasi lokal."
              : "Academic prototype. Payment, shipping, and refunds use local simulations."}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">
            {locale === "id" ? "Jelajahi" : "Explore"}
          </h2>
          <nav className="mt-4 grid gap-3 text-sm text-white/70" aria-label={locale === "id" ? "Navigasi footer" : "Footer navigation"}>
            <Link href={withLocale(locale, "/products")}>{locale === "id" ? "Koleksi" : "Collections"}</Link>
            <Link href={withLocale(locale, "/articles")}>{locale === "id" ? "Cerita Budaya" : "Culture Stories"}</Link>
            <Link href={withLocale(locale, "/seller/register")}>{locale === "id" ? "Menjadi Seller" : "Become a Seller"}</Link>
          </nav>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">
            {locale === "id" ? "Informasi" : "Information"}
          </h2>
          <nav className="mt-4 grid gap-3 text-sm text-white/70" aria-label={locale === "id" ? "Informasi legal" : "Legal information"}>
            <Link href={withLocale(locale, "/privacy")}>{locale === "id" ? "Privasi" : "Privacy"}</Link>
            <Link href={withLocale(locale, "/terms")}>{locale === "id" ? "Ketentuan" : "Terms"}</Link>
          </nav>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/60 lg:px-6">
          Copyright 2026 Lokalan. {locale === "id" ? "Dibuat untuk demonstrasi akademik." : "Built for an academic demonstration."}
        </div>
      </div>
    </footer>
  );
}
