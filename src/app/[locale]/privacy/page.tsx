import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getLocaleFromParams } from "@/lib/i18n";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  return (
    <PageShell>
      <SectionHeader title={locale === "id" ? "Kebijakan Privasi" : "Privacy Policy"} />
      <Card className="p-6 leading-7 text-stone-700">
        {locale === "id"
          ? "Placeholder kebijakan privasi untuk prototype akademik. Gunakan hanya data demonstrasi dan jangan memasukkan data pribadi atau pembayaran nyata."
          : "Privacy policy placeholder for the academic prototype. Use demonstration data only and do not enter real personal or payment information."}
      </Card>
    </PageShell>
  );
}
