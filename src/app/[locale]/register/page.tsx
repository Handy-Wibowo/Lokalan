import Link from "next/link";
import Image from "next/image";
import { registerBuyer } from "@/features/auth/actions";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, withLocale } from "@/lib/i18n";

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);

  return (
    <PageShell className="max-w-6xl">
      <div className="auth-layout">
        <div className="auth-visual">
          <Image
            src="/assets/woven-bag.png"
            alt={locale === "id" ? "Tas anyaman karya perajin lokal" : "A woven bag made by a local artisan"}
            fill
            priority
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
          <div className="auth-visual-scrim" />
          <p className="font-editorial relative z-10 max-w-lg text-3xl leading-tight text-white md:text-4xl">
            {locale === "id"
              ? "Buat akun untuk menyimpan karya lokal dalam perjalanan belanja Anda."
              : "Create an account to keep local craft in your shopping journey."}
          </p>
        </div>
        <div className="flex flex-col justify-center">
          <SectionHeader title={dict.auth.buyerRegister} editorial />
          <Card className="p-6">
            <form action={registerBuyer} className="space-y-4">
              <input type="hidden" name="locale" value={locale} />
              <label className="form-label">
                {dict.auth.name}
                <input className="form-input" name="name" required />
              </label>
              <label className="form-label">
                {dict.auth.email}
                <input className="form-input" type="email" name="email" required />
              </label>
              <label className="form-label">
                {dict.auth.password}
                <input className="form-input" type="password" name="password" minLength={8} required />
              </label>
              <button className="btn-primary w-full" type="submit">
                {dict.nav.register}
              </button>
            </form>
            <Link className="mt-5 inline-block text-sm font-bold text-emerald-800" href={withLocale(locale, "/login")}>
              {dict.nav.login}
            </Link>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
