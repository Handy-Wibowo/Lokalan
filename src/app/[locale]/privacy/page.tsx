import { Card, PageShell, SectionHeader } from "@/components/ui";
import { getLocaleFromParams } from "@/lib/i18n";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  return (
    <PageShell>
      <SectionHeader title={locale === "id" ? "Kebijakan Privasi" : "Privacy Policy"} />
      <Card className="p-6 leading-7 text-stone-700">
        {locale === "id"
          ? "Placeholder kebijakan privasi untuk MVP. Versi legal final harus ditinjau sebelum peluncuran produksi."
          : "Privacy policy placeholder for the MVP. Final legal copy should be reviewed before production launch."}
      </Card>
    </PageShell>
  );
}
