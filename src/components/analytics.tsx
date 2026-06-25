import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import {
  analyticsStatuses,
  type AnalyticsFilters,
  getAdminAnalytics,
  getSellerAnalytics,
  type TrendPoint,
} from "@/lib/analytics";
import { formatCurrency, orderStatusLabel } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getDictionary, withLocale } from "@/lib/i18n";
import { SectionHeader, StatCard } from "@/components/ui";

export function AnalyticsFiltersForm({
  locale,
  filters,
  basePath,
}: {
  locale: Locale;
  filters: AnalyticsFilters;
  basePath: string;
}) {
  return (
    <form
      className="mb-7 grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
      method="get"
      data-testid="analytics-filters"
    >
      <label className="form-label">
        {locale === "id" ? "Periode" : "Period"}
        <select className="form-select" name="range" defaultValue={filters.range}>
          <option value="7d">{locale === "id" ? "7 hari" : "7 days"}</option>
          <option value="30d">{locale === "id" ? "30 hari" : "30 days"}</option>
          <option value="all">{locale === "id" ? "Semua waktu" : "All time"}</option>
        </select>
      </label>
      <label className="form-label">
        {locale === "id" ? "Status Pesanan" : "Order Status"}
        <select className="form-select" name="status" defaultValue={filters.status}>
          <option value="ALL">{locale === "id" ? "Semua status" : "All statuses"}</option>
          {analyticsStatuses.map((status) => (
            <option key={status} value={status}>
              {orderStatusLabel(status, locale)}
            </option>
          ))}
        </select>
      </label>
      <button className="btn-primary" type="submit">
        {locale === "id" ? "Terapkan" : "Apply"}
      </button>
      <Link className="btn-secondary" href={withLocale(locale, basePath)}>
        {locale === "id" ? "Reset" : "Reset"}
      </Link>
    </form>
  );
}

export function SalesTrendChart({
  locale,
  title,
  points,
}: {
  locale: Locale;
  title: string;
  points: TrendPoint[];
}) {
  const maximum = Math.max(...points.map((point) => point.value), 1);

  return (
    <figure className="rounded-xl border border-stone-200 bg-white p-5">
      <figcaption className="mb-5 text-lg font-extrabold text-stone-950">{title}</figcaption>
      <ul className="space-y-4">
        {points.map((point) => (
          <li
            key={point.label}
            className="grid gap-2 sm:grid-cols-[7rem_1fr_9rem] sm:items-center"
            aria-label={`${point.label}: ${formatCurrency(point.value, locale)}`}
          >
            <span className="text-sm font-semibold text-stone-600">{point.label}</span>
              <span className="h-2 overflow-hidden rounded-sm bg-stone-100" aria-hidden="true">
              <span
                className="analytics-bar block h-full bg-emerald-700"
                style={{ width: `${(point.value / maximum) * 100}%` }}
              />
            </span>
            <span className="text-sm font-extrabold text-stone-900 sm:text-right">
              {formatCurrency(point.value, locale)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs leading-5 text-stone-500">
        {locale === "id"
          ? "Grafik hanya menghitung transaksi mock berstatus dibayar."
          : "The chart only includes mock transactions with paid status."}
      </p>
    </figure>
  );
}

export function OrderStatusBreakdown({
  locale,
  title,
  counts,
}: {
  locale: Locale;
  title: string;
  counts: Record<OrderStatus, number>;
}) {
  const maximum = Math.max(...Object.values(counts), 1);
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="mb-5 text-lg font-extrabold text-stone-950">{title}</h2>
      <ul className="space-y-4">
        {analyticsStatuses.map((status) => (
          <li key={status} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
            <span className="text-sm font-semibold text-stone-700">
              {orderStatusLabel(status, locale)}
            </span>
            <span className="text-sm font-extrabold text-stone-950">{counts[status]}</span>
            <span
              className="col-span-2 h-2 overflow-hidden rounded-sm bg-stone-100"
              aria-hidden="true"
            >
              <span
                className="analytics-bar analytics-bar-accent block h-full bg-amber-500"
                style={{ width: `${(counts[status] / maximum) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function SellerAnalyticsView({
  locale,
  sellerId,
  storeName,
  filters,
  basePath,
  title,
}: {
  locale: Locale;
  sellerId: string;
  storeName: string;
  filters: AnalyticsFilters;
  basePath: string;
  title: string;
}) {
  const dict = getDictionary(locale);
  const analytics = await getSellerAnalytics(sellerId, filters, locale);
  return (
    <>
      <SectionHeader
        title={title}
        description={`${storeName} - ${
          locale === "id"
            ? "seluruh angka keuangan adalah simulasi."
            : "all financial figures are simulated."
        }`}
      />
      <AnalyticsFiltersForm
        locale={locale}
        filters={filters}
        basePath={basePath}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label={dict.analytics.activeProducts} value={analytics.productCount} />
        <StatCard label={dict.analytics.filteredOrders} value={analytics.orderCount} />
        <StatCard label={dict.analytics.grossSales} value={formatCurrency(analytics.grossSales, locale)} />
        <StatCard label={dict.dashboard.commission} value={formatCurrency(analytics.commission, locale)} />
        <StatCard label={dict.analytics.netRevenue} value={formatCurrency(analytics.netRevenue, locale)} />
        <StatCard
          label={dict.analytics.refunds}
          value={`${analytics.refundCount} - ${formatCurrency(analytics.refundAmount, locale)}`}
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <SalesTrendChart
          locale={locale}
          title={dict.analytics.salesTrend}
          points={analytics.trend}
        />
        <OrderStatusBreakdown
          locale={locale}
          title={dict.analytics.orderStatus}
          counts={analytics.statusCounts}
        />
      </div>
    </>
  );
}

export async function AdminAnalyticsView({
  locale,
  filters,
  basePath,
  title,
}: {
  locale: Locale;
  filters: AnalyticsFilters;
  basePath: string;
  title: string;
}) {
  const dict = getDictionary(locale);
  const analytics = await getAdminAnalytics(filters, locale);
  return (
    <>
      <SectionHeader
        title={title}
        description={
          locale === "id"
            ? "Ringkasan operasional dan transaksi mock Lokalan."
            : "Lokalan mock transaction and operational summary."
        }
      />
      <AnalyticsFiltersForm
        locale={locale}
        filters={filters}
        basePath={basePath}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={dict.dashboard.users} value={analytics.users} />
        <StatCard label={dict.dashboard.sellers} value={analytics.sellers} />
        <StatCard label={dict.dashboard.products} value={analytics.products} />
        <StatCard label={dict.analytics.filteredOrders} value={analytics.orderCount} />
        <StatCard label={dict.analytics.grossSales} value={formatCurrency(analytics.grossSales, locale)} />
        <StatCard label={dict.dashboard.commission} value={formatCurrency(analytics.commission, locale)} />
        <StatCard label={dict.analytics.netRevenue} value={formatCurrency(analytics.netRevenue, locale)} />
        <StatCard
          label={dict.analytics.refunds}
          value={`${analytics.refundCount} - ${formatCurrency(analytics.refundAmount, locale)}`}
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <SalesTrendChart
          locale={locale}
          title={dict.analytics.salesTrend}
          points={analytics.trend}
        />
        <OrderStatusBreakdown
          locale={locale}
          title={dict.analytics.orderStatus}
          counts={analytics.statusCounts}
        />
      </div>
    </>
  );
}
