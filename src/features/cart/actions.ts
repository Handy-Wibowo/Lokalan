"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const itemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(99),
  locale: z.enum(["id", "en"]),
});

async function requireBuyer(locale: Locale) {
  const session = await getSession();
  if (!session?.user?.id) {
    redirect(`/${locale}/login`);
  }
  if (session.user.role !== "BUYER") {
    redirect(`/${locale}`);
  }
  return session.user;
}

export async function addToCart(formData: FormData) {
  const parsed = itemSchema.parse(Object.fromEntries(formData));
  const user = await requireBuyer(parsed.locale);

  const product = await prisma.product.findUnique({
    where: { id: parsed.productId },
    select: { id: true, stock: true, isActive: true },
  });

  if (!product?.isActive || product.stock < 1) {
    redirect(`/${parsed.locale}/products`);
  }

  const cart = await prisma.cart.upsert({
    where: { buyerId: user.id },
    update: {},
    create: { buyerId: user.id },
  });

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
    update: {
      quantity: {
        increment: Math.min(parsed.quantity, product.stock),
      },
    },
    create: {
      cartId: cart.id,
      productId: product.id,
      quantity: Math.min(parsed.quantity, product.stock),
    },
  });

  revalidatePath(`/${parsed.locale}/cart`);
  redirect(`/${parsed.locale}/cart`);
}

export async function updateCartItem(formData: FormData) {
  const itemId = String(formData.get("itemId"));
  const quantity = Number(formData.get("quantity"));
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const user = await requireBuyer(locale);

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });
  if (!item || item.cart.buyerId !== user.id) {
    redirect(`/${locale}/cart`);
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: Math.min(quantity, 99) },
    });
  }

  revalidatePath(`/${locale}/cart`);
}

export async function removeCartItem(formData: FormData) {
  const itemId = String(formData.get("itemId"));
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const user = await requireBuyer(locale);
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });
  if (item?.cart.buyerId === user.id) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  }
  revalidatePath(`/${locale}/cart`);
}
