import Link from "next/link";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import type { OrderStatus, VerificationStatus } from "@prisma/client";

export function PageShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main id="main-content" tabIndex={-1} className={clsx("mx-auto w-full max-w-7xl px-4 py-8 lg:px-6", className)}>
      {children}
    </main>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-700">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-black tracking-tight text-stone-950 md:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">{description}</p>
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
    <div className={clsx("rounded-lg border border-stone-200 bg-white shadow-sm", className)}>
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
    <span className={clsx("inline-flex rounded-md border px-2 py-1 text-xs font-bold", tones[tone])}>
      {children}
    </span>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status === "APPROVED") return <Badge tone="emerald">Verified</Badge>;
  if (status === "REJECTED") return <Badge tone="rose">Rejected</Badge>;
  return <Badge tone="amber">Pending</Badge>;
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "COMPLETED"
      ? "emerald"
      : status === "CANCELLED"
        ? "rose"
        : status === "WAITING_PAYMENT"
          ? "amber"
          : "stone";
  return <Badge tone={tone}>{status.replaceAll("_", " ")}</Badge>;
}

export function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-stone-950">{value}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="rounded-lg border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-sm text-stone-600"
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
    <Link href={href} className="font-bold text-emerald-800 hover:text-emerald-950">
      {children}
    </Link>
  );
}
