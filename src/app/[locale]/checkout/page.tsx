import { createMockCheckout } from "@/features/checkout/actions";
import { SubmitButton } from "@/components/submit-button";
import { Card, PageShell, SectionHeader } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["BUYER"]);
  const cart = await prisma.cart.findUnique({
    where: { buyerId: user.id },
    include: {
      items: {
        include: {
          product: {
            include: { seller: true },
          },
        },
      },
    },
  });
  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <PageShell>
      <SectionHeader
        title={dict.checkout.title}
        description={
          locale === "id"
            ? "Pembayaran dan pengiriman dibuat mock. Pesanan langsung berstatus Paid."
            : "Payment and shipping are mocked. Orders are marked Paid immediately."
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-6">
          <form action={createMockCheckout} className="grid gap-4 md:grid-cols-2">
            <input type="hidden" name="locale" value={locale} />
            <label className="form-label">
              {locale === "id" ? "Nama Penerima" : "Recipient Name"}
              <input className="form-input" name="shippingName" defaultValue={user.name ?? ""} required />
            </label>
            <label className="form-label">
              {locale === "id" ? "Telepon" : "Phone"}
              <input className="form-input" name="shippingPhone" required />
            </label>
            <label className="form-label md:col-span-2">
              {dict.checkout.address}
              <textarea className="form-textarea" name="shippingAddress" required />
            </label>
            <label className="form-label">
              {locale === "id" ? "Kota" : "City"}
              <input className="form-input" name="shippingCity" required />
            </label>
            <label className="form-label">
              {locale === "id" ? "Negara" : "Country"}
              <input className="form-input" name="shippingCountry" defaultValue="Indonesia" required />
            </label>
            <label className="form-label">
              {dict.checkout.shipping}
              <select className="form-select" name="shippingOption">
                <option value="mock-regular">Mock regular shipping - Rp25.000</option>
                <option value="mock-express">Mock express shipping - Rp45.000</option>
              </select>
            </label>
            <label className="form-label">
              {dict.checkout.payment}
              <select className="form-select" name="paymentMethod">
                <option value="Mock bank transfer">Mock bank transfer</option>
                <option value="Mock credit card">Mock credit card</option>
                <option value="Mock e-wallet">Mock e-wallet</option>
              </select>
            </label>
            <label className="form-label md:col-span-2">
              {dict.checkout.voucher}
              <input className="form-input" name="voucherCode" placeholder="LOKAL10" />
            </label>
            <SubmitButton className="btn-primary md:col-span-2" pendingLabel={dict.common.processing} disabled={!items.length}>
              {dict.checkout.placeOrder}
            </SubmitButton>
          </form>
        </Card>

        <Card className="h-fit p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-extrabold text-stone-950">{dict.cart.summary}</h2>
          <div className="mt-4 space-y-3 text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3">
                <span>{localize(locale, item.product, "name")} x {item.quantity}</span>
                <strong>{formatCurrency(item.product.price * item.quantity)}</strong>
              </div>
            ))}
            <div className="border-t border-stone-200 pt-3 flex justify-between">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
