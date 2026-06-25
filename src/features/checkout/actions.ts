"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  getPaymentOption,
  getShippingOption,
  shippingScopes,
} from "@/lib/checkout-options";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type CheckoutActionState = {
  error: string;
  fieldErrors: Record<string, string>;
};

class CheckoutStockError extends Error {}

const checkoutSchema = z.object({
  locale: z.enum(["id", "en"]),
  shippingScope: z.enum(shippingScopes),
  shippingName: z.string().trim().min(2).max(100),
  shippingPhone: z.string().trim().min(6).max(30),
  shippingAddress: z.string().trim().min(8).max(300),
  shippingCity: z.string().trim().min(2).max(100),
  shippingRegion: z.string().trim().min(2).max(100),
  shippingPostalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/),
  shippingCountry: z.string().trim().min(2).max(100),
  shippingOption: z.string().trim().min(2),
  paymentMethod: z.string().trim().min(2),
  voucherCode: z.string().trim().max(30).optional(),
});

function checkoutError(locale: "id" | "en") {
  return locale === "id"
    ? "Detail checkout tidak valid. Periksa tujuan, alamat, kurir, dan pembayaran."
    : "The checkout details are invalid. Check the destination, address, carrier, and payment.";
}

function checkoutProcessingError(locale: "id" | "en") {
  return locale === "id"
    ? "Pesanan belum dapat dibuat. Coba kembali."
    : "The order could not be created. Try again.";
}

function checkoutStockError(locale: "id" | "en") {
  return locale === "id"
    ? "Stok salah satu produk tidak lagi mencukupi. Periksa kembali keranjang Anda."
    : "One of the products no longer has enough stock. Review your cart.";
}

function checkoutFieldErrors(error: z.ZodError, locale: "id" | "en") {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (!field || errors[field]) continue;

    if (field === "shippingPhone") {
      errors[field] =
        locale === "id"
          ? "Masukkan nomor telepon sepanjang 6-30 karakter."
          : "Enter a phone number between 6 and 30 characters.";
    } else if (field === "shippingAddress") {
      errors[field] =
        locale === "id"
          ? "Alamat harus berisi minimal 8 karakter."
          : "The address must contain at least 8 characters.";
    } else if (field === "shippingPostalCode") {
      errors[field] =
        locale === "id"
          ? "Gunakan kode pos 3-12 karakter berupa huruf, angka, spasi, atau tanda hubung."
          : "Use a 3-12 character postal code with letters, numbers, spaces, or hyphens.";
    } else {
      errors[field] =
        locale === "id" ? "Kolom ini belum valid." : "This field is invalid.";
    }
  }

  return errors;
}

export async function createMockCheckout(
  _previousState: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const locale = formData.get("locale") === "en" ? "en" : "id";
  const result = checkoutSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    return {
      error: checkoutError(locale),
      fieldErrors: checkoutFieldErrors(result.error, locale),
    };
  }
  const parsed = result.data;
  const shippingOption = getShippingOption(
    parsed.shippingScope,
    parsed.shippingOption,
  );
  const paymentOption = getPaymentOption(
    parsed.shippingScope,
    parsed.paymentMethod,
  );
  const country = parsed.shippingCountry.toLowerCase();
  const destinationMatches =
    parsed.shippingScope === "DOMESTIC"
      ? country === "indonesia"
      : country !== "indonesia";

  if (!shippingOption || !paymentOption || !destinationMatches) {
    return {
      error: checkoutError(parsed.locale),
      fieldErrors: {
        ...(!shippingOption
          ? {
              shippingOption:
                parsed.locale === "id"
                  ? "Kurir tidak sesuai dengan tujuan pengiriman."
                  : "The carrier does not match the shipping destination.",
            }
          : {}),
        ...(!paymentOption
          ? {
              paymentMethod:
                parsed.locale === "id"
                  ? "Pembayaran tidak tersedia untuk tujuan ini."
                  : "The payment method is not available for this destination.",
            }
          : {}),
        ...(!destinationMatches
          ? {
              shippingCountry:
                parsed.locale === "id"
                  ? "Negara tidak sesuai dengan jenis tujuan pengiriman."
                  : "The country does not match the shipping destination type.",
            }
          : {}),
      },
    };
  }

  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/${parsed.locale}/login`);
  }
  if (session.user.role !== "BUYER") {
    redirect(`/${parsed.locale}`);
  }

  const cartPromise = prisma.cart.findUnique({
    where: { buyerId: session.user.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: "asc" } },
              seller: true,
            },
          },
        },
      },
    },
  });
  const commissionSettingPromise = prisma.commissionSetting.findUnique({
    where: { name: "default" },
  });
  let cart: Awaited<typeof cartPromise>;
  let commissionSetting: Awaited<typeof commissionSettingPromise>;
  try {
    [cart, commissionSetting] = await Promise.all([
      cartPromise,
      commissionSettingPromise,
    ]);
  } catch (error) {
    console.error("Checkout data could not be loaded.", error);
    return {
      error: checkoutProcessingError(parsed.locale),
      fieldErrors: {},
    };
  }

  if (!cart?.items.length) {
    redirect(`/${parsed.locale}/cart`);
  }

  const unavailableProduct = cart.items.some(
    (item) =>
      !item.product.isActive ||
      item.product.verificationStatus !== "APPROVED" ||
      item.product.stock < item.quantity,
  );
  if (unavailableProduct) {
    return { error: checkoutStockError(parsed.locale), fieldErrors: {} };
  }

  const ratePercent = commissionSetting?.ratePercent ?? 10;
  const shippingFee = shippingOption.feeIdr;
  const discount = parsed.voucherCode?.toUpperCase() === "LOKAL10" ? 10000 : 0;
  const groups = new Map<string, typeof cart.items>();

  for (const item of cart.items) {
    groups.set(item.product.sellerId, [
      ...(groups.get(item.product.sellerId) ?? []),
      item,
    ]);
  }

  const firstOrderIds: string[] = [];

  try {
    await prisma.$transaction(async (tx) => {
      for (const [sellerId, items] of groups) {
        const subtotal = items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0,
        );
        const orderTotal = subtotal + shippingFee - discount;

        for (const item of items) {
          const stockUpdate = await tx.product.updateMany({
            where: {
              id: item.productId,
              isActive: true,
              verificationStatus: "APPROVED",
              stock: { gte: item.quantity },
            },
            data: { stock: { decrement: item.quantity } },
          });
          if (stockUpdate.count !== 1) throw new CheckoutStockError();
        }

        const order = await tx.order.create({
          data: {
            buyerId: session.user.id,
            sellerId,
            shippingName: parsed.shippingName,
            shippingPhone: parsed.shippingPhone,
            shippingAddress: parsed.shippingAddress,
            shippingCity: parsed.shippingCity,
            shippingRegion: parsed.shippingRegion,
            shippingPostalCode: parsed.shippingPostalCode,
            shippingCountry:
              parsed.shippingScope === "DOMESTIC"
                ? "Indonesia"
                : parsed.shippingCountry,
            shippingScope: parsed.shippingScope,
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
                    note: `${parsed.shippingScope} mock order created at checkout.`,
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
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    });
  } catch (error) {
    if (error instanceof CheckoutStockError) {
      return { error: checkoutStockError(parsed.locale), fieldErrors: {} };
    }
    console.error("Checkout transaction failed.", error);
    return {
      error: checkoutProcessingError(parsed.locale),
      fieldErrors: {},
    };
  }

  redirect(
    `/${parsed.locale}/orders${firstOrderIds[0] ? `/${firstOrderIds[0]}` : ""}`,
  );
}
