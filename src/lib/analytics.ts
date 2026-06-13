import type { OrderStatus, Prisma } from "@prisma/client";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export const analyticsRanges = ["7d", "30d", "all"] as const;
export type AnalyticsRange = (typeof analyticsRanges)[number];
export const analyticsStatuses = [
  "WAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
] as const satisfies readonly OrderStatus[];
export type AnalyticsStatus = OrderStatus | "ALL";

export type AnalyticsFilters = {
  range: AnalyticsRange;
  status: AnalyticsStatus;
};

type SearchParams = Record<string, string | string[] | undefined>;

type AnalyticsOrder = Prisma.OrderGetPayload<{
  include: { transaction: true; commission: true };
}>;

export type TrendPoint = {
  label: string;
  value: number;
};

export type OrderAnalytics = {
  orderCount: number;
  grossSales: number;
  commission: number;
  netRevenue: number;
  refundCount: number;
  refundAmount: number;
  statusCounts: Record<OrderStatus, number>;
  trend: TrendPoint[];
};

function singleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseAnalyticsFilters(searchParams: SearchParams): AnalyticsFilters {
  const rangeValue = singleValue(searchParams.range);
  const statusValue = singleValue(searchParams.status);
  return {
    range: analyticsRanges.includes(rangeValue as AnalyticsRange)
      ? (rangeValue as AnalyticsRange)
      : "30d",
    status:
      statusValue === "ALL" || analyticsStatuses.includes(statusValue as OrderStatus)
        ? (statusValue as AnalyticsStatus)
        : "ALL",
  };
}

function startOfDay(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function addDays(date: Date, days: number) {
  const value = new Date(date);
  value.setDate(value.getDate() + days);
  return value;
}

function rangeStart(range: AnalyticsRange) {
  if (range === "all") return undefined;
  const days = range === "7d" ? 6 : 29;
  return addDays(startOfDay(new Date()), -days);
}

function orderWhere(range: AnalyticsRange, sellerId?: string): Prisma.OrderWhereInput {
  const createdAt = rangeStart(range);
  return {
    ...(sellerId ? { sellerId } : {}),
    ...(createdAt ? { createdAt: { gte: createdAt } } : {}),
  };
}

function paidAmount(order: AnalyticsOrder) {
  return order.transaction?.status === "PAID" ? order.transaction.amount : 0;
}

function dateFormatter(locale: Locale, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", options);
}

function buildTrend(
  orders: AnalyticsOrder[],
  range: AnalyticsRange,
  locale: Locale,
): TrendPoint[] {
  const now = startOfDay(new Date());

  if (range === "7d") {
    const formatter = dateFormatter(locale, { weekday: "short", day: "numeric" });
    return Array.from({ length: 7 }, (_, index) => {
      const start = addDays(now, index - 6);
      const end = addDays(start, 1);
      return {
        label: formatter.format(start),
        value: orders
          .filter((order) => order.createdAt >= start && order.createdAt < end)
          .reduce((total, order) => total + paidAmount(order), 0),
      };
    });
  }

  if (range === "30d") {
    const formatter = dateFormatter(locale, { day: "numeric", month: "short" });
    return Array.from({ length: 6 }, (_, index) => {
      const start = addDays(now, -29 + index * 5);
      const end = addDays(start, 5);
      return {
        label: `${formatter.format(start)} - ${formatter.format(addDays(end, -1))}`,
        value: orders
          .filter((order) => order.createdAt >= start && order.createdAt < end)
          .reduce((total, order) => total + paidAmount(order), 0),
      };
    });
  }

  const formatter = dateFormatter(locale, { month: "short", year: "numeric" });
  const monthly = new Map<string, { date: Date; value: number }>();
  for (const order of orders) {
    const date = new Date(order.createdAt.getFullYear(), order.createdAt.getMonth(), 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const current = monthly.get(key) ?? { date, value: 0 };
    current.value += paidAmount(order);
    monthly.set(key, current);
  }
  if (!monthly.size) {
    monthly.set(`${now.getFullYear()}-${now.getMonth()}`, {
      date: new Date(now.getFullYear(), now.getMonth(), 1),
      value: 0,
    });
  }
  return [...monthly.values()]
    .sort((left, right) => left.date.getTime() - right.date.getTime())
    .map((point) => ({ label: formatter.format(point.date), value: point.value }));
}

function summarizeOrders(
  rangeOrders: AnalyticsOrder[],
  filters: AnalyticsFilters,
  locale: Locale,
): OrderAnalytics {
  const filteredOrders =
    filters.status === "ALL"
      ? rangeOrders
      : rangeOrders.filter((order) => order.status === filters.status);
  const paidOrders = filteredOrders.filter(
    (order) => order.transaction?.status === "PAID",
  );
  const refundedOrders = filteredOrders.filter(
    (order) => order.transaction?.status === "REFUNDED",
  );
  const grossSales = paidOrders.reduce(
    (total, order) => total + (order.transaction?.amount ?? 0),
    0,
  );
  const commission = paidOrders.reduce(
    (total, order) => total + (order.commission?.amount ?? 0),
    0,
  );
  const statusCounts = Object.fromEntries(
    analyticsStatuses.map((status) => [
      status,
      rangeOrders.filter((order) => order.status === status).length,
    ]),
  ) as Record<OrderStatus, number>;

  return {
    orderCount: filteredOrders.length,
    grossSales,
    commission,
    netRevenue: grossSales - commission,
    refundCount: refundedOrders.length,
    refundAmount: refundedOrders.reduce(
      (total, order) => total + (order.transaction?.amount ?? 0),
      0,
    ),
    statusCounts,
    trend: buildTrend(filteredOrders, filters.range, locale),
  };
}

async function loadOrders(filters: AnalyticsFilters, sellerId?: string) {
  return prisma.order.findMany({
    where: orderWhere(filters.range, sellerId),
    include: { transaction: true, commission: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getSellerAnalytics(
  sellerId: string,
  filters: AnalyticsFilters,
  locale: Locale,
) {
  const [orders, productCount] = await Promise.all([
    loadOrders(filters, sellerId),
    prisma.product.count({ where: { sellerId, isActive: true } }),
  ]);
  return {
    ...summarizeOrders(orders, filters, locale),
    productCount,
  };
}

export async function getAdminAnalytics(
  filters: AnalyticsFilters,
  locale: Locale,
) {
  const [orders, users, sellers, products] = await Promise.all([
    loadOrders(filters),
    prisma.user.count(),
    prisma.seller.count(),
    prisma.product.count({ where: { isActive: true } }),
  ]);
  return {
    ...summarizeOrders(orders, filters, locale),
    users,
    sellers,
    products,
  };
}
