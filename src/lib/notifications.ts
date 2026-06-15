import type { Role } from "@prisma/client";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export type LocalNotification = {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: "stone" | "emerald" | "amber" | "rose";
};

type NotificationUser = {
  id: string;
  role: Role;
};

export async function getNotificationsForUser(
  user: NotificationUser,
  locale: Locale,
): Promise<LocalNotification[]> {
  if (user.role === "BUYER") {
    const [orders, reviews, refunds] = await Promise.all([
      prisma.order.findMany({
        where: {
          buyerId: user.id,
          status: { in: ["PAID", "PROCESSING", "SHIPPED"] },
        },
        include: { seller: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.review.findMany({
        where: { buyerId: user.id, moderationStatus: "PENDING" },
        include: { product: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.refundRequest.findMany({
        where: { buyerId: user.id, status: { in: ["OPEN", "REVIEWING"] } },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return [
      ...orders.map((order) => ({
        id: `buyer-order-${order.id}`,
        title:
          locale === "id"
            ? `Pesanan ${order.status.replaceAll("_", " ")}`
            : `Order ${order.status.replaceAll("_", " ")}`,
        description:
          locale === "id"
            ? `Pesanan dari ${order.seller.storeName} memiliki pembaruan status.`
            : `Your order from ${order.seller.storeName} has a status update.`,
        href: `/${locale}/orders/${order.id}`,
        tone: order.status === "SHIPPED" ? ("emerald" as const) : ("amber" as const),
      })),
      ...reviews.map((review) => ({
        id: `buyer-review-${review.id}`,
        title: locale === "id" ? "Ulasan menunggu moderasi" : "Review awaiting moderation",
        description:
          locale === "id"
            ? `${review.product.nameId} sedang diperiksa admin.`
            : `${review.product.nameEn} is being reviewed by an admin.`,
        href: `/${locale}/orders/${review.orderId}`,
        tone: "amber" as const,
      })),
      ...refunds.map((refund) => ({
        id: `buyer-refund-${refund.id}`,
        title: locale === "id" ? "Refund mock sedang diproses" : "Mock refund in progress",
        description:
          locale === "id"
            ? `Status pengajuan: ${refund.status}.`
            : `Request status: ${refund.status}.`,
        href: `/${locale}/orders/${refund.orderId}`,
        tone: "rose" as const,
      })),
    ];
  }

  if (user.role === "SELLER") {
    const seller = await prisma.seller.findUnique({
      where: { userId: user.id },
      include: {
        products: {
          where: { verificationStatus: { in: ["PENDING", "REJECTED"] } },
          orderBy: { updatedAt: "desc" },
        },
        orders: {
          where: { status: { in: ["PAID", "PROCESSING"] } },
          include: { buyer: true },
          orderBy: { updatedAt: "desc" },
        },
      },
    });
    if (!seller) return [];

    return [
      ...(seller.verificationStatus === "APPROVED"
        ? []
        : [
            {
              id: `seller-verification-${seller.id}`,
              title:
                locale === "id"
                  ? "Status verifikasi profil seller"
                  : "Seller profile verification",
              description:
                locale === "id"
                  ? `Profil toko berstatus ${seller.verificationStatus}.`
                  : `Your store profile is ${seller.verificationStatus}.`,
              href: `/${locale}/seller/profile`,
              tone:
                seller.verificationStatus === "REJECTED"
                  ? ("rose" as const)
                  : ("amber" as const),
            },
          ]),
      ...seller.orders.map((order) => ({
        id: `seller-order-${order.id}`,
        title:
          locale === "id" ? "Pesanan perlu diproses" : "Order needs processing",
        description:
          locale === "id"
            ? `Pesanan dari ${order.buyer.name} berstatus ${order.status}.`
            : `${order.buyer.name}'s order is ${order.status}.`,
        href: `/${locale}/seller/orders/${order.id}`,
        tone: "amber" as const,
      })),
      ...seller.products.map((product) => ({
        id: `seller-product-${product.id}`,
        title:
          locale === "id"
            ? "Status verifikasi produk"
            : "Product verification status",
        description:
          locale === "id"
            ? `${product.nameId} berstatus ${product.verificationStatus}.`
            : `${product.nameEn} is ${product.verificationStatus}.`,
        href: `/${locale}/seller/products/${product.id}/edit`,
        tone:
          product.verificationStatus === "REJECTED"
            ? ("rose" as const)
            : ("amber" as const),
      })),
    ];
  }

  const [sellers, products, reviews, refunds] = await Promise.all([
    prisma.seller.findMany({
      where: { verificationStatus: "PENDING" },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.product.findMany({
      where: { verificationStatus: "PENDING" },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.review.findMany({
      where: { moderationStatus: "PENDING" },
      include: { product: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.refundRequest.findMany({
      where: { status: { in: ["OPEN", "REVIEWING"] } },
      include: { buyer: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return [
    ...sellers.map((seller) => ({
      id: `admin-seller-${seller.id}`,
      title: locale === "id" ? "Seller menunggu verifikasi" : "Seller awaiting verification",
      description: `${seller.storeName} · ${seller.location}`,
      href: `/${locale}/admin/sellers`,
      tone: "amber" as const,
    })),
    ...products.map((product) => ({
      id: `admin-product-${product.id}`,
      title: locale === "id" ? "Produk menunggu verifikasi" : "Product awaiting verification",
      description: locale === "id" ? product.nameId : product.nameEn,
      href: `/${locale}/admin/products`,
      tone: "amber" as const,
    })),
    ...reviews.map((review) => ({
      id: `admin-review-${review.id}`,
      title: locale === "id" ? "Ulasan menunggu moderasi" : "Review awaiting moderation",
      description: locale === "id" ? review.product.nameId : review.product.nameEn,
      href: `/${locale}/admin/reviews`,
      tone: "stone" as const,
    })),
    ...refunds.map((refund) => ({
      id: `admin-refund-${refund.id}`,
      title: locale === "id" ? "Refund mock perlu ditinjau" : "Mock refund needs review",
      description:
        locale === "id"
          ? `Pengajuan dari ${refund.buyer.name} berstatus ${refund.status}.`
          : `${refund.buyer.name}'s request is ${refund.status}.`,
      href: `/${locale}/admin/refunds`,
      tone: "rose" as const,
    })),
  ];
}
