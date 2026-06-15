"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { RefundStatus, ReviewStatus, VerificationStatus } from "@prisma/client";
import { getSession } from "@/lib/auth";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

async function requireAdmin(locale: Locale) {
  const session = await getSession();
  if (!session?.user?.id) redirect(`/${locale}/login`);
  if (session.user.role !== "ADMIN") redirect(`/${locale}`);
  return session.user;
}

export async function verifyProduct(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const admin = await requireAdmin(locale);
  const productId = String(formData.get("productId"));
  const status = String(formData.get("status")) as VerificationStatus;

  await prisma.product.update({
    where: { id: productId },
    data: {
      verificationStatus: status,
      isVerifiedProduct: status === "APPROVED" && formData.get("isVerifiedProduct") === "on",
      isHandmade: formData.get("isHandmade") === "on",
      isLocalProduct: formData.get("isLocalProduct") === "on",
      verifications: {
        create: {
          status,
          notes: String(formData.get("notes") ?? ""),
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      },
    },
  });

  revalidatePath(`/${locale}/admin/products`);
  revalidatePath(`/${locale}/products`);
}

export async function verifySeller(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const admin = await requireAdmin(locale);
  const sellerId = String(formData.get("sellerId"));
  const status = String(formData.get("status")) as VerificationStatus;

  const seller = await prisma.seller.update({
    where: { id: sellerId },
    data: {
      verificationStatus: status,
      verifications: {
        create: {
          status,
          notes: String(formData.get("notes") ?? ""),
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      },
    },
  });
  for (const currentLocale of ["id", "en"] as const) {
    revalidatePath(`/${currentLocale}/admin/sellers`);
    revalidatePath(`/${currentLocale}/seller/profile`);
    revalidatePath(`/${currentLocale}/artisans/${seller.slug}`);
  }
}

const categorySchema = z.object({
  locale: z.enum(["id", "en"]),
  nameId: z.string().min(2),
  nameEn: z.string().min(2),
  descriptionId: z.string().min(5),
  descriptionEn: z.string().min(5),
  imageUrl: z.string().optional(),
});

export async function createCategory(formData: FormData) {
  const parsed = categorySchema.parse(Object.fromEntries(formData));
  await requireAdmin(parsed.locale);
  await prisma.category.create({
    data: {
      nameId: parsed.nameId,
      nameEn: parsed.nameEn,
      slug: `${slugify(parsed.nameEn)}-${Date.now().toString(36)}`,
      descriptionId: parsed.descriptionId,
      descriptionEn: parsed.descriptionEn,
      imageUrl: parsed.imageUrl || null,
    },
  });
  revalidatePath(`/${parsed.locale}/admin/categories`);
}

export async function updateCommissionRate(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  await requireAdmin(locale);
  const ratePercent = Number(formData.get("ratePercent"));
  await prisma.commissionSetting.upsert({
    where: { name: "default" },
    create: { name: "default", ratePercent },
    update: { ratePercent },
  });
  revalidatePath(`/${locale}/admin/commissions`);
}

export async function moderateReview(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  await requireAdmin(locale);
  const reviewId = String(formData.get("reviewId"));
  const status = z.enum(["APPROVED", "REJECTED"]).parse(
    String(formData.get("status")),
  ) as ReviewStatus;

  const review = await prisma.$transaction(async (tx) => {
    const updated = await tx.review.update({
      where: { id: reviewId },
      data: { moderationStatus: status },
      include: { product: true },
    });
    const aggregate = await tx.review.aggregate({
      where: {
        productId: updated.productId,
        moderationStatus: "APPROVED",
      },
      _avg: { rating: true },
    });
    await tx.product.update({
      where: { id: updated.productId },
      data: { averageRating: aggregate._avg.rating ?? 0 },
    });
    return updated;
  });

  for (const currentLocale of ["id", "en"] as const) {
    revalidatePath(`/${currentLocale}/admin/reviews`);
    revalidatePath(`/${currentLocale}/seller/reviews`);
    revalidatePath(`/${currentLocale}/products/${review.product.slug}`);
  }
}

export async function updateRefundStatus(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const admin = await requireAdmin(locale);
  const refundId = String(formData.get("refundId"));
  const status = z.enum(["REVIEWING", "RESOLVED", "REJECTED"]).parse(
    String(formData.get("status")),
  ) as RefundStatus;
  const adminNote = z.string().trim().max(1000).parse(
    String(formData.get("adminNote") ?? ""),
  );

  const refund = await prisma.$transaction(async (tx) => {
    const current = await tx.refundRequest.findUnique({
      where: { id: refundId },
    });
    if (!current) redirect(`/${locale}/admin/refunds`);
    const transitions: Record<RefundStatus, RefundStatus[]> = {
      OPEN: ["REVIEWING", "REJECTED"],
      REVIEWING: ["RESOLVED", "REJECTED"],
      RESOLVED: [],
      REJECTED: [],
    };
    if (!transitions[current.status].includes(status)) return current;

    const updated = await tx.refundRequest.update({
      where: { id: refundId },
      data: {
        status,
        adminNote: adminNote || null,
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
    });

    if (status === "RESOLVED") {
      await tx.transaction.updateMany({
        where: { orderId: updated.orderId },
        data: { status: "REFUNDED" },
      });
      await tx.commission.updateMany({
        where: { orderId: updated.orderId },
        data: { amount: 0 },
      });
    }

    return updated;
  });

  for (const currentLocale of ["id", "en"] as const) {
    revalidatePath(`/${currentLocale}/admin/refunds`);
    revalidatePath(`/${currentLocale}/admin/orders`);
    revalidatePath(`/${currentLocale}/orders/${refund.orderId}`);
  }
}
