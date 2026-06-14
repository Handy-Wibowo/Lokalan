import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { DocumentLanguage } from "@/components/document-language";
import { isLocale, type Locale } from "@/lib/i18n";

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <div className="app-frame">
      <DocumentLanguage />
      <a className="skip-link" href="#main-content">
        {locale === "id" ? "Lewati ke konten utama" : "Skip to main content"}
      </a>
      <SiteHeader locale={locale as Locale} />
      {children}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-8 text-sm text-stone-500 md:grid-cols-[1fr_auto] md:items-end lg:px-6">
          <div>
            <p className="font-extrabold text-stone-800">Lokalan</p>
            <p className="mt-1 max-w-2xl leading-6">
            {locale === "id"
              ? "MVP marketplace bilingual untuk kerajinan lokal Indonesia. Pembayaran dan pengiriman masih mock."
              : "Bilingual MVP marketplace for Indonesian local handicrafts. Payment and shipping are mock integrations."}
            </p>
          </div>
          <div className="flex gap-4 font-semibold">
            <a href={`/${locale}/privacy`} className="hover:text-emerald-800">
              {locale === "id" ? "Privasi" : "Privacy"}
            </a>
            <a href={`/${locale}/terms`} className="hover:text-emerald-800">
              {locale === "id" ? "Ketentuan" : "Terms"}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
