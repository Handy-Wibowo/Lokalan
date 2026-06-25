import Link from "next/link";
import Image from "next/image";
import { removeCartItem, updateCartItem } from "@/features/cart/actions";
import { SubmitButton } from "@/components/submit-button";
import { Card, EmptyState, PageShell, SectionHeader } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { getDictionary, getLocaleFromParams, localize, withLocale } from "@/lib/i18n";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { defaultProductImage } from "@/lib/urls";

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await getLocaleFromParams(params);
  const dict = getDictionary(locale);
  const user = await requireUser(locale, ["BUYER"]);
  const cart = await prisma.cart.findUnique({
    where: { buyerId: user.id },
    include: {
      items: {
        include: {
          product: {
            include: { seller: true, images: { orderBy: { sortOrder: "asc" } } },
          },
        },
      },
    },
  });
  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <PageShell>
      <SectionHeader title={dict.cart.title} />
      {items.length ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative aspect-[4/3] w-full shrink-0 sm:w-40">
                    <Image
                      src={item.product.images[0]?.url ?? defaultProductImage}
                      alt={localize(locale, item.product, "name")}
                      fill
                      sizes="(min-width: 640px) 160px, 100vw"
                      className="rounded-lg object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <Link
                      href={withLocale(locale, `/products/${item.product.slug}`)}
                      className="font-black text-stone-950 hover:text-emerald-800"
                    >
                      {localize(locale, item.product, "name")}
                    </Link>
                    <p className="mt-1 text-sm text-stone-600">{item.product.seller.storeName}</p>
                    <p className="mt-2 font-black text-emerald-800">{formatCurrency(item.product.price, locale)}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <form action={updateCartItem} className="flex gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="itemId" value={item.id} />
                        <input
                          className="form-input w-24"
                          type="number"
                          name="quantity"
                          min="1"
                          max={item.product.stock}
                          defaultValue={item.quantity}
                          aria-label={locale === "id" ? "Jumlah produk" : "Product quantity"}
                        />
                        <SubmitButton className="btn-secondary" pendingLabel={dict.common.saving}>{dict.common.save}</SubmitButton>
                      </form>
                      <form action={removeCartItem}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="itemId" value={item.id} />
                        <SubmitButton className="btn-secondary" pendingLabel={dict.common.processing}>{dict.common.delete}</SubmitButton>
                      </form>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Card className="h-fit p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold text-stone-950">{dict.cart.summary}</h2>
            <div className="mt-4 flex justify-between text-sm">
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal, locale)}</strong>
            </div>
            <p className="mt-3 text-xs leading-5 text-stone-500">
              {locale === "id"
                ? "Ongkir, voucher, pembayaran, dan komisi dihitung saat checkout mock."
                : "Shipping, voucher, payment, and commission are calculated at mock checkout."}
            </p>
            <Link className="btn-primary mt-5 w-full" href={withLocale(locale, "/checkout")}>
              {dict.cart.checkout}
            </Link>
          </Card>
        </div>
      ) : (
        <EmptyState message={dict.common.empty} />
      )}
    </PageShell>
  );
}
