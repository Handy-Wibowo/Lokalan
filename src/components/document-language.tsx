"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function DocumentLanguage() {
  const pathname = usePathname();
  const locale = pathname.startsWith("/en") ? "en" : "id";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.hydrated = "true";
  }, [locale]);

  return null;
}
