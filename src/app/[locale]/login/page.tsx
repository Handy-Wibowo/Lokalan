import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, withLocale } from "@/lib/i18n";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);

  return (
    <PageShell className="max-w-xl">
      <SectionHeader title={dict.auth.loginTitle} description={dict.auth.demoHint} />
      <Card className="p-6">
        <LoginForm
          locale={locale}
          labels={{
            email: dict.auth.email,
            password: dict.auth.password,
            login: dict.nav.login,
          }}
        />
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <Link className="font-bold text-emerald-800" href={withLocale(locale, "/register")}>
            {dict.auth.buyerRegister}
          </Link>
          <Link className="font-bold text-emerald-800" href={withLocale(locale, "/seller/register")}>
            {dict.auth.sellerRegister}
          </Link>
        </div>
      </Card>
    </PageShell>
  );
}
