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
    <main
      id="main-content"
      tabIndex={-1}
      className={clsx("mx-auto w-full max-w-7xl px-4 py-8 md:py-10 lg:px-6", className)}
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
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-stone-200 pb-5 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-2 text-xs font-bold uppercase text-emerald-700">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-extrabold text-stone-950 md:text-3xl">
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
    <div className="border-l-2 border-emerald-700 bg-white px-4 py-3">
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-stone-950">{value}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm leading-6 text-stone-600"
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
