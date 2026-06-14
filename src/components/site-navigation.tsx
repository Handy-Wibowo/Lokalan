"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function SiteNavigation({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`site-nav ${open ? "is-open" : ""}`}>
      <button
        className="site-nav-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="site-navigation-panel"
        aria-label={
          open
            ? locale === "id"
              ? "Tutup navigasi"
              : "Close navigation"
            : locale === "id"
              ? "Buka navigasi"
              : "Open navigation"
        }
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        <ChevronDown className="site-nav-chevron size-3.5" aria-hidden />
      </button>
      <nav
        id="site-navigation-panel"
        className="site-nav-panel"
        aria-label={locale === "id" ? "Navigasi utama" : "Main navigation"}
        onClick={() => setOpen(false)}
      >
        {children}
      </nav>
    </div>
  );
}
