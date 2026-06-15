import Link from "next/link";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import type { OrderStatus, VerificationStatus } from "@prisma/client";
import type { Locale } from "@/lib/i18n";
import { orderStatusLabel } from "@/lib/format";

export function PageShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={clsx("mx-auto w-full max-w-7xl px-4 py-9 md:py-12 lg:px-6", className)}
    >
      {children}
    </main>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  editorial = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  editorial?: boolean;
}) {
  return (
    <div className="page-heading mb-8 flex flex-col gap-5 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 text-xs font-bold text-terracotta">
            {eyebrow}
          </p>
        ) : null}
        <h1 className={clsx("text-3xl text-stone-950 md:text-4xl", editorial ? "font-editorial" : "font-extrabold")}>
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600 md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("surface rounded-xl", className)}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "stone",
}: {
  children: ReactNode;
  tone?: "stone" | "emerald" | "amber" | "rose";
}) {
  const tones = {
    stone: "border-stone-200 bg-stone-50 text-stone-700",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    rose: "border-rose-200 bg-rose-50 text-rose-800",
  };
  return (
    <span className={clsx("inline-flex rounded-full border px-2.5 py-1 text-xs font-bold", tones[tone])}>
      {children}
    </span>
  );
}

export function VerificationBadge({
  status,
  locale = "en",
}: {
  status: VerificationStatus;
  locale?: Locale;
}) {
  if (status === "APPROVED") return <Badge tone="emerald">{locale === "id" ? "Terverifikasi" : "Verified"}</Badge>;
  if (status === "REJECTED") return <Badge tone="rose">{locale === "id" ? "Ditolak" : "Rejected"}</Badge>;
  return <Badge tone="amber">{locale === "id" ? "Menunggu" : "Pending"}</Badge>;
}

export function StatusBadge({
  status,
  locale = "en",
}: {
  status: OrderStatus;
  locale?: Locale;
}) {
  const tone =
    status === "COMPLETED"
      ? "emerald"
      : status === "CANCELLED"
        ? "rose"
        : status === "WAITING_PAYMENT"
          ? "amber"
          : "stone";
  return <Badge tone={tone}>{orderStatusLabel(status, locale)}</Badge>;
}

export function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="stat-block rounded-xl bg-white px-5 py-4">
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-extrabold text-stone-950">{value}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="empty-state rounded-xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm leading-6 text-stone-600"
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}

export function InlineLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-950">
      {children}
    </Link>
  );
}
