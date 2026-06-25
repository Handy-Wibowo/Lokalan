import { CheckoutForm } from "@/components/checkout-form";
import { PageShell, SectionHeader } from "@/components/ui";
import { getDictionary, getLocaleFromParams, localize } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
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
  const subtotalIdr = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const sellerGroupCount = new Set(
    items.map((item) => item.product.sellerId),
  ).size;

  return (
    <PageShell>
      <SectionHeader
        title={dict.checkout.title}
        description={
          locale === "id"
            ? "Pilih tujuan domestik atau internasional. Pembayaran dan pengiriman tetap berupa simulasi akademik."
            : "Choose domestic or international delivery. Payment and shipping remain academic simulations."
        }
      />
      <CheckoutForm
        locale={locale}
        recipientName={user.name ?? ""}
        items={items.map((item) => ({
          id: item.id,
          name: localize(locale, item.product, "name"),
          quantity: item.quantity,
          totalIdr: item.product.price * item.quantity,
        }))}
        subtotalIdr={subtotalIdr}
        sellerGroupCount={sellerGroupCount}
        labels={{
          address: dict.checkout.address,
          shipping: dict.checkout.shipping,
          payment: dict.checkout.payment,
          voucher: dict.checkout.voucher,
          placeOrder: dict.checkout.placeOrder,
          summary: dict.cart.summary,
          processing: dict.common.processing,
        }}
      />
    </PageShell>
  );
}
