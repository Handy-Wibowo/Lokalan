export const themeCookieName = "lokalan-theme";
export const themeCookieMaxAge = 60 * 60 * 24 * 365;

export const themes = ["light", "dark"] as const;
export type Theme = (typeof themes)[number];

export function isTheme(value: string | undefined): value is Theme {
  return value === "light" || value === "dark";
}
