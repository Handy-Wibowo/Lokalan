import type { OrderStatus, VerificationStatus } from "@prisma/client";
import type { Locale } from "@/lib/i18n";

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function orderStatusLabel(status: OrderStatus, locale: Locale) {
  const labels: Record<OrderStatus, { id: string; en: string }> = {
    WAITING_PAYMENT: { id: "Menunggu Pembayaran", en: "Waiting Payment" },
    PAID: { id: "Dibayar", en: "Paid" },
    PROCESSING: { id: "Diproses", en: "Processing" },
    SHIPPED: { id: "Dikirim", en: "Shipped" },
    COMPLETED: { id: "Selesai", en: "Completed" },
    CANCELLED: { id: "Dibatalkan", en: "Cancelled" },
  };
  return labels[status][locale];
}

export function verificationLabel(status: VerificationStatus, locale: Locale) {
  const labels: Record<VerificationStatus, { id: string; en: string }> = {
    PENDING: { id: "Menunggu", en: "Pending" },
    APPROVED: { id: "Disetujui", en: "Approved" },
    REJECTED: { id: "Ditolak", en: "Rejected" },
  };
  return labels[status][locale];
}
