"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import {
  themeCookieMaxAge,
  themeCookieName,
  type Theme,
} from "@/lib/theme";
import type { Locale } from "@/lib/i18n";

export function ThemeToggle({
  initialTheme,
  locale,
}: {
  initialTheme: Theme;
  locale: Locale;
}) {
  const [theme, setTheme] = useState(initialTheme);
  const nextTheme = theme === "light" ? "dark" : "light";
  const label =
    locale === "id"
      ? nextTheme === "dark"
        ? "Aktifkan mode gelap"
        : "Aktifkan mode terang"
      : nextTheme === "dark"
        ? "Switch to dark mode"
        : "Switch to light mode";

  function toggleTheme() {
    document.documentElement.dataset.theme = nextTheme;
    document.cookie = `${themeCookieName}=${nextTheme}; path=/; max-age=${themeCookieMaxAge}; samesite=lax`;
    setTheme(nextTheme);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={theme === "dark"}
      data-testid="theme-toggle"
    >
      {theme === "light" ? (
        <Moon className="size-4.5" aria-hidden />
      ) : (
        <Sun className="size-4.5" aria-hidden />
      )}
    </button>
  );
}
