"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { OrderStatus } from "@prisma/client";
import { getSession } from "@/lib/auth";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { defaultProductImage } from "@/lib/urls";

export type SellerProfileActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

const productSchema = z.object({
  locale: z.enum(["id", "en"]),
  productId: z.string().optional(),
  categoryId: z.string().min(1),
  nameId: z.string().min(2),
  nameEn: z.string().min(2),
  descriptionId: z.string().min(10),
  descriptionEn: z.string().min(10),
  price: z.coerce.number().int().min(1000),
  materialId: z.string().min(2),
  materialEn: z.string().min(2),
  size: z.string().min(1),
  stock: z.coerce.number().int().min(0),
  originRegion: z.string().min(2),
  culturalStoryId: z.string().min(10),
  culturalStoryEn: z.string().min(10),
  imageUrl: z.string().optional(),
});

const sellerProfileSchema = z.object({
  locale: z.enum(["id", "en"]),
  storeName: z.string().trim().min(2).max(80),
  artisanName: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  originRegion: z.string().trim().min(2).max(80),
  descriptionId: z.string().trim().min(20).max(1200),
  descriptionEn: z.string().trim().min(20).max(1200),
  logoUrl: z
    .string()
    .trim()
    .refine((value) => !value || value.startsWith("/"), {
      message: "Logo must use a local path.",
    }),
});

async function requireSeller(locale: Locale) {
  const session = await getSession();
  if (!session?.user?.id) redirect(`/${locale}/login`);
  if (session.user.role !== "SELLER") redirect(`/${locale}`);

  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });
  if (!seller) redirect(`/${locale}/seller/register`);
  return { user: session.user, seller };
}

export async function updateSellerProfile(
  _previousState: SellerProfileActionState,
  formData: FormData,
): Promise<SellerProfileActionState> {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const result = sellerProfileSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    return {
      status: "error",
      message:
        locale === "id"
          ? "Periksa kembali semua kolom. Deskripsi minimal 20 karakter dan logo harus berupa path lokal."
          : "Check every field. Descriptions require at least 20 characters and the logo must use a local path.",
    };
  }

  const { seller } = await requireSeller(result.data.locale);

  try {
    await prisma.seller.update({
      where: { id: seller.id },
      data: {
        storeName: result.data.storeName,
        artisanName: result.data.artisanName,
        location: result.data.location,
        originRegion: result.data.originRegion,
        descriptionId: result.data.descriptionId,
        descriptionEn: result.data.descriptionEn,
        logoUrl: result.data.logoUrl || null,
        verificationStatus: "PENDING",
        verifications: {
          create: {
            status: "PENDING",
            notes: "Seller updated public profile and requested reverification.",
          },
        },
      },
    });
  } catch {
    return {
      status: "error",
      message:
        locale === "id"
          ? "Profil belum dapat disimpan. Coba kembali."
          : "The profile could not be saved. Try again.",
    };
  }

  for (const currentLocale of ["id", "en"] as const) {
    revalidatePath(`/${currentLocale}/seller/profile`);
    revalidatePath(`/${currentLocale}/artisans/${seller.slug}`);
    revalidatePath(`/${currentLocale}/admin/sellers`);
  }

  return {
    status: "success",
    message:
      locale === "id"
        ? "Profil tersimpan dan menunggu verifikasi ulang admin."
        : "Profile saved and awaiting admin reverification.",
  };
}

export async function saveProduct(formData: FormData) {
  const parsed = productSchema.parse(Object.fromEntries(formData));
  const { seller } = await requireSeller(parsed.locale);
  const imageUrl = parsed.imageUrl?.trim() || defaultProductImage;

  if (parsed.productId) {
    const product = await prisma.product.findFirst({
      where: { id: parsed.productId, sellerId: seller.id },
    });
    if (!product) redirect(`/${parsed.locale}/seller/products`);

    await prisma.product.update({
      where: { id: product.id },
      data: {
        categoryId: parsed.categoryId,
        nameId: parsed.nameId,
        nameEn: parsed.nameEn,
        descriptionId: parsed.descriptionId,
        descriptionEn: parsed.descriptionEn,
        price: parsed.price,
        materialId: parsed.materialId,
        materialEn: parsed.materialEn,
        size: parsed.size,
        stock: parsed.stock,
        originRegion: parsed.originRegion,
        culturalStoryId: parsed.culturalStoryId,
        culturalStoryEn: parsed.culturalStoryEn,
        verificationStatus: "PENDING",
        isVerifiedProduct: false,
        images: {
          deleteMany: {},
          create: {
            url: imageUrl,
            altId: parsed.nameId,
            altEn: parsed.nameEn,
            sortOrder: 0,
          },
        },
      },
    });
  } else {
    await prisma.product.create({
      data: {
        sellerId: seller.id,
        categoryId: parsed.categoryId,
        nameId: parsed.nameId,
        nameEn: parsed.nameEn,
        slug: `${slugify(parsed.nameEn || parsed.nameId)}-${Date.now().toString(36)}`,
        descriptionId: parsed.descriptionId,
        descriptionEn: parsed.descriptionEn,
        price: parsed.price,
        materialId: parsed.materialId,
        materialEn: parsed.materialEn,
        size: parsed.size,
        stock: parsed.stock,
        originRegion: parsed.originRegion,
        culturalStoryId: parsed.culturalStoryId,
        culturalStoryEn: parsed.culturalStoryEn,
        verificationStatus: "PENDING",
        isVerifiedProduct: false,
        isHandmade: true,
        isLocalProduct: true,
        images: {
          create: {
            url: imageUrl,
            altId: parsed.nameId,
            altEn: parsed.nameEn,
            sortOrder: 0,
          },
        },
        verifications: {
          create: {
            status: "PENDING",
            notes: "Seller submitted product for admin verification.",
          },
        },
      },
    });
  }

  revalidatePath(`/${parsed.locale}/seller/products`);
  redirect(`/${parsed.locale}/seller/products`);
}

export async function deleteSellerProduct(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const productId = String(formData.get("productId"));
  const { seller } = await requireSeller(locale);
  await prisma.product.updateMany({
    where: { id: productId, sellerId: seller.id },
    data: { isActive: false },
  });
  revalidatePath(`/${locale}/seller/products`);
}

export async function updateSellerOrderStatus(formData: FormData) {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const orderId = String(formData.get("orderId"));
  const status = String(formData.get("status")) as OrderStatus;
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
  const { user, seller } = await requireSeller(locale);
  const order = await prisma.order.findFirst({ where: { id: orderId, sellerId: seller.id } });
  if (!order) redirect(`/${locale}/seller/orders`);

  const transitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
    PAID: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["COMPLETED"],
  };
  if (!transitions[order.status]?.includes(status)) {
    revalidatePath(`/${locale}/seller/orders/${order.id}`);
    return;
  }
  if (status === "SHIPPED" && (trackingNumber.length < 6 || trackingNumber.length > 40)) {
    revalidatePath(`/${locale}/seller/orders/${order.id}`);
    return;
  }

  // Status history keeps order tracking auditable for buyer, seller, and admin views.
  await prisma.order.update({
    where: { id: order.id },
    data: {
      status,
      trackingNumber: status === "SHIPPED" ? trackingNumber : order.trackingNumber,
      shippedAt: status === "SHIPPED" ? new Date() : order.shippedAt,
      statusHistory: {
        create: {
          fromStatus: order.status,
          toStatus: status,
          changedById: user.id,
          note:
            status === "SHIPPED"
              ? `Mock shipment created with tracking ${trackingNumber}.`
              : "Seller updated order status.",
        },
      },
    },
  });
  revalidatePath(`/${locale}/seller/orders`);
  revalidatePath(`/${locale}/seller/orders/${order.id}`);
  revalidatePath(`/${locale}/orders/${order.id}`);
  revalidatePath(`/${locale}/admin/orders`);
}
