import Link from "next/link";
import { Bell, LayoutDashboard, ShoppingCart, Store, UserRound } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LogoutButton } from "@/components/logout-button";
import { SiteNavigation } from "@/components/site-navigation";
import { getDictionary, type Locale, withLocale } from "@/lib/i18n";
import { getOptionalUser } from "@/lib/permissions";
import { getNotificationsForUser } from "@/lib/notifications";

export async function SiteHeader({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const user = await getOptionalUser();
  const notificationCount = user
    ? (await getNotificationsForUser(user, locale)).length
    : 0;

  return (
    <header className="site-header sticky top-0 z-40 border-b border-stone-200 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 lg:px-6">
        <Link href={withLocale(locale)} className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-800 text-[15px] font-extrabold text-white shadow-sm">
              Lo
          </span>
          <span className="min-w-0">
            <span className="block text-base font-extrabold text-stone-950">
              {dict.brand}
            </span>
            <span className="hidden truncate text-xs text-stone-500 sm:block">{dict.tagline}</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} />
          <SiteNavigation locale={locale}>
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
                <>
                  <Link
                    href={withLocale(locale, "/notifications")}
                    className="notification-button"
                    aria-label={`${dict.nav.notifications}: ${notificationCount}`}
                    title={dict.nav.notifications}
                    data-testid="notification-link"
                  >
                    <Bell className="size-5" aria-hidden />
                    {notificationCount ? (
                      <span className="notification-count">
                        {notificationCount > 9 ? "9+" : notificationCount}
                      </span>
                    ) : null}
                  </Link>
                  <LogoutButton label={dict.nav.logout} locale={locale} />
                </>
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
          </SiteNavigation>
        </div>
      </div>
    </header>
  );
}
