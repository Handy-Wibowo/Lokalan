import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const demoPassword = "Password123!";

export async function waitForHydration(page: Page) {
  await page.locator('html[data-hydrated="true"]').waitFor({ state: "attached" });
}

export async function login(page: Page, email: string, locale: "id" | "en" = "id") {
  await page.context().clearCookies();
  await page.goto(`/${locale}/login`);
  await waitForHydration(page);
  await page
    .getByTestId("login-form")
    .waitFor({ state: "visible" });
  await page.locator('[data-testid="login-form"][data-hydrated="true"]').waitFor();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(locale === "id" ? "Password" : "Password").fill(demoPassword);
  await page.getByRole("button", { name: locale === "id" ? "Masuk" : "Log in" }).click();
  await expect(page).toHaveURL(new RegExp(`/${locale}$`), { timeout: 20_000 });
  const logout = page.getByRole("button", { name: locale === "id" ? "Keluar" : "Log out" });
  if (!(await logout.isVisible())) {
    const menu = page.getByRole("button", {
      name: locale === "id" ? "Buka navigasi" : "Open navigation",
    });
    if (await menu.isVisible()) await menu.click();
  }
  await expect(logout).toBeVisible();
}

export async function expectNoSeriousA11yViolations(page: Page) {
  await waitForHydration(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
}
