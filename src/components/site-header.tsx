import Link from "next/link";
import { LayoutDashboard, ShoppingCart, Store, UserRound } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LogoutButton } from "@/components/logout-button";
import { getDictionary, type Locale, withLocale } from "@/lib/i18n";
import { getOptionalUser } from "@/lib/permissions";

export async function SiteHeader({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const user = await getOptionalUser();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link href={withLocale(locale)} className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-md bg-emerald-800 text-lg font-black text-white">
              LO
            </span>
            <span>
              <span className="block text-base font-black tracking-tight text-stone-950">
                {dict.brand}
              </span>
              <span className="block text-xs text-stone-500">{dict.tagline}</span>
            </span>
          </Link>
          <LanguageSwitcher locale={locale} />
        </div>

        <nav
          className="flex flex-wrap items-center gap-2 text-sm"
          aria-label={locale === "id" ? "Navigasi utama" : "Main navigation"}
        >
          <Link className="nav-link" href={withLocale(locale, "/products")}>
            {dict.nav.products}
          </Link>
          <Link className="nav-link" href={withLocale(locale, "/articles")}>
            {dict.nav.articles}
          </Link>
          {user?.role === "BUYER" ? (
            <>
              <Link className="nav-link" href={withLocale(locale, "/cart")}>
                <ShoppingCart className="size-4" aria-hidden />
                {dict.nav.cart}
              </Link>
              <Link className="nav-link" href={withLocale(locale, "/orders")}>
                {dict.nav.orders}
              </Link>
            </>
          ) : null}
          {user?.role === "SELLER" ? (
            <Link className="nav-link" href={withLocale(locale, "/seller/dashboard")}>
              <Store className="size-4" aria-hidden />
              {dict.nav.seller}
            </Link>
          ) : null}
          {user?.role === "ADMIN" ? (
            <Link className="nav-link" href={withLocale(locale, "/admin/dashboard")}>
              <LayoutDashboard className="size-4" aria-hidden />
              {dict.nav.admin}
            </Link>
          ) : null}
          {user ? (
            <LogoutButton label={dict.nav.logout} locale={locale} />
          ) : (
            <>
              <Link className="nav-link" href={withLocale(locale, "/login")}>
                <UserRound className="size-4" aria-hidden />
                {dict.nav.login}
              </Link>
              <Link className="btn-primary" href={withLocale(locale, "/register")}>
                {dict.nav.register}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
