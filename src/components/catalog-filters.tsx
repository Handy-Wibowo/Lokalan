"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function CatalogFilters({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`catalog-filters mb-7 ${open ? "is-open" : ""}`}>
      <button
        className="catalog-filter-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="catalog-filter-form"
        onClick={() => setOpen((current) => !current)}
      >
        <span>{locale === "id" ? "Filter katalog" : "Catalog filters"}</span>
        <ChevronDown className="size-4" aria-hidden />
      </button>
      <div id="catalog-filter-form" className="catalog-filter-form">
        {children}
      </div>
    </div>
  );
}
