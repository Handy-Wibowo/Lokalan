"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const checkoutSchema = z.object({
  locale: z.enum(["id", "en"]),
  shippingName: z.string().min(2),
  shippingPhone: z.string().min(6),
  shippingAddress: z.string().min(8),
  shippingCity: z.string().min(2),
  shippingCountry: z.string().min(2).default("Indonesia"),
  shippingOption: z.string().min(2),
  paymentMethod: z.string().min(2),
  voucherCode: z.string().optional(),
});

export async function createMockCheckout(formData: FormData) {
  const parsed = checkoutSchema.parse(Object.fromEntries(formData));
  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/${parsed.locale}/login`);
  }
  if (session.user.role !== "BUYER") {
    redirect(`/${parsed.locale}`);
  }

  const cart = await prisma.cart.findUnique({
    where: { buyerId: session.user.id },
    include: {
      items: {
        include: {
          product: {
            include: { images: { orderBy: { sortOrder: "asc" } }, seller: true },
          },
        },
      },
    },
  });

  if (!cart?.items.length) {
    redirect(`/${parsed.locale}/cart`);
  }

  const commissionSetting = await prisma.commissionSetting.findUnique({
    where: { name: "default" },
  });
  const ratePercent = commissionSetting?.ratePercent ?? 10;
  const shippingFee = parsed.shippingOption.includes("express") ? 45000 : 25000;
  const discount = parsed.voucherCode?.toUpperCase() === "LOKAL10" ? 10000 : 0;
  const groups = new Map<string, typeof cart.items>();

  for (const item of cart.items) {
    groups.set(item.product.sellerId, [...(groups.get(item.product.sellerId) ?? []), item]);
  }

  const firstOrderIds: string[] = [];

  await prisma.$transaction(async (tx) => {
    for (const [sellerId, items] of groups) {
      const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      );
      const orderTotal = subtotal + shippingFee - discount;

      const order = await tx.order.create({
        data: {
          buyerId: session.user.id,
          sellerId,
          shippingName: parsed.shippingName,
          shippingPhone: parsed.shippingPhone,
          shippingAddress: parsed.shippingAddress,
          shippingCity: parsed.shippingCity,
          shippingCountry: parsed.shippingCountry,
          shippingOption: parsed.shippingOption,
          voucherCode: parsed.voucherCode || null,
          subtotal,
          shippingFee,
          discount,
          total: orderTotal,
          status: "PAID",
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              productNameId: item.product.nameId,
              productNameEn: item.product.nameEn,
              productImageUrl: item.product.images[0]?.url,
              unitPrice: item.product.price,
              quantity: item.quantity,
              total: item.product.price * item.quantity,
            })),
          },
          statusHistory: {
            createMany: {
              data: [
                {
                  toStatus: "WAITING_PAYMENT",
                  changedById: session.user.id,
                  note: "Order created at mock checkout.",
                },
                {
                  fromStatus: "WAITING_PAYMENT",
                  toStatus: "PAID",
                  changedById: session.user.id,
                  note: "Mock payment paid instantly.",
                },
              ],
            },
          },
          transaction: {
            create: {
              paymentMethod: parsed.paymentMethod,
              mockReference: `MOCK-${Date.now().toString(36).toUpperCase()}`,
              status: "PAID",
              amount: orderTotal,
              paidAt: new Date(),
            },
          },
          commission: {
            create: {
              ratePercent,
              amount: Math.round(orderTotal * (ratePercent / 100)),
            },
          },
        },
      });

      firstOrderIds.push(order.id);

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
  });

  redirect(`/${parsed.locale}/orders${firstOrderIds[0] ? `/${firstOrderIds[0]}` : ""}`);
}
