import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getLocaleFromParams } from "@/lib/i18n";

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  return (
    <PageShell>
      <SectionHeader title={locale === "id" ? "Syarat dan Ketentuan" : "Terms and Conditions"} />
      <Card className="p-6 leading-7 text-stone-700">
        {locale === "id"
          ? "Placeholder syarat dan ketentuan untuk MVP marketplace kerajinan lokal. Pembayaran dan pengiriman masih mock."
          : "Terms and conditions placeholder for the local handicraft marketplace MVP. Payment and shipping remain mock."}
      </Card>
    </PageShell>
  );
}
