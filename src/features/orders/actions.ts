"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  locale: z.enum(["id", "en"]),
  orderItemId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(500),
});

const refundSchema = z.object({
  locale: z.enum(["id", "en"]),
  orderId: z.string().min(1),
  reason: z.string().trim().min(20).max(1000),
});

async function requireBuyer(locale: "id" | "en") {
  const session = await getSession();
  if (!session?.user?.id) redirect(`/${locale}/login`);
  if (session.user.role !== "BUYER") redirect(`/${locale}`);
  return session.user;
}

export async function submitReview(formData: FormData) {
  const parsed = reviewSchema.parse(Object.fromEntries(formData));
  const buyer = await requireBuyer(parsed.locale);
  const item = await prisma.orderItem.findFirst({
    where: {
      id: parsed.orderItemId,
      order: { buyerId: buyer.id, status: "COMPLETED" },
    },
    include: { review: true, order: true, product: true },
  });

  if (!item) redirect(`/${parsed.locale}/orders`);
  if (item.review) {
    revalidatePath(`/${parsed.locale}/orders/${item.orderId}`);
    return;
  }

  await prisma.review.create({
    data: {
      productId: item.productId,
      orderId: item.orderId,
      orderItemId: item.id,
      buyerId: buyer.id,
      rating: parsed.rating,
      comment: parsed.comment,
      moderationStatus: "PENDING",
    },
  });

  revalidatePath(`/${parsed.locale}/orders/${item.orderId}`);
  revalidatePath(`/${parsed.locale}/admin/reviews`);
}

export async function submitRefundRequest(formData: FormData) {
  const parsed = refundSchema.parse(Object.fromEntries(formData));
  const buyer = await requireBuyer(parsed.locale);
  const order = await prisma.order.findFirst({
    where: {
      id: parsed.orderId,
      buyerId: buyer.id,
      status: { in: ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"] },
    },
    include: { refundRequests: true },
  });

  if (!order) redirect(`/${parsed.locale}/orders`);
  if (order.refundRequests.length) {
    revalidatePath(`/${parsed.locale}/orders/${order.id}`);
    return;
  }

  await prisma.refundRequest.create({
    data: {
      orderId: order.id,
      buyerId: buyer.id,
      reason: parsed.reason,
    },
  });

  revalidatePath(`/${parsed.locale}/orders/${order.id}`);
  revalidatePath(`/${parsed.locale}/admin/refunds`);
}
