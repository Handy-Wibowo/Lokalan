"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { VerificationStatus } from "@prisma/client";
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

  await prisma.seller.update({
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
  revalidatePath(`/${locale}/admin/sellers`);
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
