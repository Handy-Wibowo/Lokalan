import Link from "next/link";
import Image from "next/image";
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
    <PageShell className="max-w-6xl">
      <div className="auth-layout">
        <div className="auth-visual">
          <Image
            src="/assets/artisan-rupa-rasa-v2.png"
            alt={locale === "id" ? "Perajin Lokalan sedang berkarya" : "A Lokalan artisan at work"}
            fill
            priority
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
          <div className="auth-visual-scrim" />
          <p className="font-editorial relative z-10 max-w-lg text-3xl leading-tight text-white md:text-4xl">
            {locale === "id"
              ? "Masuk untuk melanjutkan perjalanan dari karya menuju cerita."
              : "Sign in to continue the journey from craft to story."}
          </p>
        </div>
        <div className="flex flex-col justify-center">
          <SectionHeader title={dict.auth.loginTitle} description={dict.auth.demoHint} editorial />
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
        </div>
      </div>
    </PageShell>
  );
}
