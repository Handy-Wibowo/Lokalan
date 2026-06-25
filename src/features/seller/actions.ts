"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { OrderStatus } from "@prisma/client";
import { getSession } from "@/lib/auth";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import {
  deleteProductUpload,
  storeProductUpload,
} from "@/lib/product-upload";
import { slugify } from "@/lib/slug";

export type SellerProfileActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export type ProductActionState = {
  status: "idle" | "error";
  message: string;
  fieldErrors: Record<string, string>;
  values: Record<string, string>;
  revision: number;
};

const productSchema = z.object({
  locale: z.enum(["id", "en"]),
  productId: z.string().optional(),
  categoryId: z.string().min(1),
  nameId: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionId: z.string().trim().min(10).max(2000),
  descriptionEn: z.string().trim().min(10).max(2000),
  price: z.coerce.number().int().min(1000),
  materialId: z.string().trim().min(2).max(120),
  materialEn: z.string().trim().min(2).max(120),
  size: z.string().trim().min(1).max(120),
  stock: z.coerce.number().int().min(0),
  originRegion: z.string().trim().min(2).max(120),
  culturalStoryId: z.string().trim().min(10).max(3000),
  culturalStoryEn: z.string().trim().min(10).max(3000),
});

const productFormFields = [
  "categoryId",
  "nameId",
  "nameEn",
  "descriptionId",
  "descriptionEn",
  "price",
  "materialId",
  "materialEn",
  "size",
  "stock",
  "originRegion",
  "culturalStoryId",
  "culturalStoryEn",
] as const;

function productFormValues(formData: FormData) {
  return Object.fromEntries(
    productFormFields.map((field) => [field, String(formData.get(field) ?? "")]),
  );
}

function productValidationMessage(locale: Locale) {
  return locale === "id"
    ? "Periksa kembali kolom yang ditandai. Produk belum disimpan."
    : "Check the highlighted fields. The product has not been saved.";
}

function productDatabaseMessage(locale: Locale) {
  return locale === "id"
    ? "Produk belum dapat disimpan. Coba kembali."
    : "The product could not be saved. Try again.";
}

function productFieldErrors(error: z.ZodError, locale: Locale) {
  const errors: Record<string, string> = {};
  const longCopyFields = new Set([
    "descriptionId",
    "descriptionEn",
    "culturalStoryId",
    "culturalStoryEn",
  ]);

  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (!field || errors[field]) continue;

    if (longCopyFields.has(field)) {
      errors[field] =
        locale === "id"
          ? "Isi minimal 10 karakter."
          : "Enter at least 10 characters.";
    } else if (field === "price") {
      errors[field] =
        locale === "id"
          ? "Harga harus berupa bilangan bulat minimal Rp1.000."
          : "Price must be an integer of at least IDR 1,000.";
    } else if (field === "stock") {
      errors[field] =
        locale === "id"
          ? "Stok harus berupa bilangan bulat nol atau lebih."
          : "Stock must be a non-negative integer.";
    } else {
      errors[field] =
        locale === "id" ? "Kolom ini belum valid." : "This field is invalid.";
    }
  }

  return errors;
}

function productImageError(
  locale: Locale,
  reason: "empty" | "too-large" | "unsupported",
) {
  if (reason === "too-large") {
    return locale === "id"
      ? "Ukuran foto maksimal 4 MB."
      : "The photo must be 4 MB or smaller.";
  }
  if (reason === "unsupported") {
    return locale === "id"
      ? "Gunakan foto JPEG, PNG, atau WebP yang valid."
      : "Use a valid JPEG, PNG, or WebP photo.";
  }
  return locale === "id"
    ? "Pilih foto produk."
    : "Choose a product photo.";
}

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

export async function saveProduct(
  previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const locale = String(formData.get("locale")) === "en" ? "en" : "id";
  const values = productFormValues(formData);
  const failedState = (
    message: string,
    fieldErrors: Record<string, string>,
  ): ProductActionState => ({
    status: "error",
    message,
    fieldErrors,
    values,
    revision: previousState.revision + 1,
  });
  const result = productSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    return failedState(
      productValidationMessage(locale),
      productFieldErrors(result.error, locale),
    );
  }

  const parsed = result.data;
  const { seller } = await requireSeller(parsed.locale);
  const product = parsed.productId
    ? await prisma.product.findFirst({
        where: { id: parsed.productId, sellerId: seller.id },
        include: { images: { orderBy: { sortOrder: "asc" } } },
      })
    : null;

  if (parsed.productId && !product) {
    redirect(`/${parsed.locale}/seller/products`);
  }

  const imageEntry = formData.get("imageFile");
  const imageFile = imageEntry instanceof File && imageEntry.size ? imageEntry : null;
  if (!product && !imageFile) {
    return failedState(productValidationMessage(parsed.locale), {
        imageFile: productImageError(parsed.locale, "empty"),
    });
  }

  let uploadedImageUrl: string | null = null;
  if (imageFile) {
    try {
      const upload = await storeProductUpload(imageFile);
      if (!upload.ok) {
        return failedState(productValidationMessage(parsed.locale), {
            imageFile: productImageError(parsed.locale, upload.reason),
        });
      }
      uploadedImageUrl = upload.url;
    } catch (error) {
      console.error("Product image upload failed.", error);
      return failedState(
          parsed.locale === "id"
            ? "Foto produk belum dapat disimpan. Coba kembali."
            : "The product photo could not be saved. Try again.",
        {},
      );
    }
  }

  const previousImageUrl = product?.images[0]?.url ?? null;

  try {
    if (product) {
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
          ...(uploadedImageUrl
            ? {
                images: {
                  deleteMany: {},
                  create: {
                    url: uploadedImageUrl,
                    altId: parsed.nameId,
                    altEn: parsed.nameEn,
                    sortOrder: 0,
                  },
                },
              }
            : {}),
        },
      });
    } else {
      if (!uploadedImageUrl) {
        return failedState(productValidationMessage(parsed.locale), {
            imageFile: productImageError(parsed.locale, "empty"),
        });
      }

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
              url: uploadedImageUrl,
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
  } catch (error) {
    try {
      await deleteProductUpload(uploadedImageUrl);
    } catch (cleanupError) {
      console.warn("Failed product upload could not be removed.", cleanupError);
    }
    console.error("Product save failed.", error);
    return failedState(productDatabaseMessage(parsed.locale), {});
  }

  if (uploadedImageUrl && previousImageUrl) {
    try {
      await deleteProductUpload(previousImageUrl);
    } catch (error) {
      console.warn("Previous product upload could not be removed.", error);
    }
  }

  for (const currentLocale of ["id", "en"] as const) {
    revalidatePath(`/${currentLocale}/seller/products`);
    revalidatePath(`/${currentLocale}/admin/products`);
  }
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
