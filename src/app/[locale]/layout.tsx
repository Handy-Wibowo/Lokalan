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
    <div className="min-h-screen bg-stone-50 text-stone-950">
      <DocumentLanguage />
      <a className="skip-link" href="#main-content">
        {locale === "id" ? "Lewati ke konten utama" : "Skip to main content"}
      </a>
      <SiteHeader locale={locale as Locale} />
      {children}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-stone-500 lg:px-6">
          <p className="font-bold text-stone-800">Lokalan</p>
          <p>
            {locale === "id"
              ? "MVP marketplace bilingual untuk kerajinan lokal Indonesia. Pembayaran dan pengiriman masih mock."
              : "Bilingual MVP marketplace for Indonesian local handicrafts. Payment and shipping are mock integrations."}
          </p>
        </div>
      </footer>
    </div>
  );
}
