import type {
  OrderStatus,
  RefundStatus,
  ReviewStatus,
  VerificationStatus,
} from "@prisma/client";
import type { Locale } from "@/lib/i18n";

export const IDR_PER_USD = 17_500;

export function formatCurrency(amountIdr: number, locale: Locale) {
  const isEnglish = locale === "en";
  return new Intl.NumberFormat(isEnglish ? "en-US" : "id-ID", {
    style: "currency",
    currency: isEnglish ? "USD" : "IDR",
    minimumFractionDigits: isEnglish ? 2 : 0,
    maximumFractionDigits: isEnglish ? 2 : 0,
  }).format(isEnglish ? amountIdr / IDR_PER_USD : amountIdr);
}

export function priceInputToIdr(value: string | undefined, locale: Locale) {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(locale === "en" ? amount * IDR_PER_USD : amount);
}

export function convertPriceQueryValue(
  value: string,
  fromLocale: Locale,
  toLocale: Locale,
) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || fromLocale === toLocale) return value;
  const converted =
    fromLocale === "id" ? amount / IDR_PER_USD : amount * IDR_PER_USD;
  return toLocale === "en"
    ? String(Number(converted.toFixed(2)))
    : String(Math.round(converted));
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

export function reviewStatusLabel(status: ReviewStatus, locale: Locale) {
  const labels: Record<ReviewStatus, { id: string; en: string }> = {
    PENDING: { id: "Menunggu moderasi", en: "Pending moderation" },
    APPROVED: { id: "Disetujui", en: "Approved" },
    REJECTED: { id: "Ditolak", en: "Rejected" },
  };
  return labels[status][locale];
}

export function refundStatusLabel(status: RefundStatus, locale: Locale) {
  const labels: Record<RefundStatus, { id: string; en: string }> = {
    OPEN: { id: "Diajukan", en: "Submitted" },
    REVIEWING: { id: "Sedang ditinjau", en: "Under review" },
    RESOLVED: { id: "Selesai", en: "Resolved" },
    REJECTED: { id: "Ditolak", en: "Rejected" },
  };
  return labels[status][locale];
}
