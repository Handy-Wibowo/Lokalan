import "server-only";
import { cookies } from "next/headers";
import { isTheme, themeCookieName, type Theme } from "@/lib/theme";

export async function getThemePreference(): Promise<Theme> {
  const value = (await cookies()).get(themeCookieName)?.value;
  return isTheme(value) ? value : "light";
}
