import { clsx } from "clsx";

export function BrandLogo({
  inverse = false,
  compact = false,
  className,
}: {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <span
      className={clsx("brand-logo", inverse && "brand-logo-inverse", className)}
      aria-label="Lokalan"
    >
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-mark-thread brand-mark-thread-left" />
        <span className="brand-mark-thread brand-mark-thread-right" />
      </span>
      {compact ? null : <span className="brand-wordmark">Lokalan</span>}
    </span>
  );
}
