import Link from "next/link";
import { registerBuyer } from "@/features/auth/actions";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, withLocale } from "@/lib/i18n";

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);

  return (
    <PageShell className="max-w-xl">
      <SectionHeader title={dict.auth.buyerRegister} />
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
    </PageShell>
  );
}
