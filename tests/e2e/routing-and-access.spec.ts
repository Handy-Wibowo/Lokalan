import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("defaults to Indonesian and preserves the page when switching language", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/id$/);

  await page.goto("/id/products?q=batik&min=175000");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/products\?q=batik&min=10$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});

test("protected routes redirect guests and reject the wrong role", async ({ page }) => {
  await page.goto("/id/orders");
  await expect(page).toHaveURL(/\/id\/login$/);

  await login(page, "buyer@example.com");
  await page.goto("/id/admin/dashboard");
  await expect(page).toHaveURL(/\/id$/);

  await page.goto("/id/seller/dashboard");
  await expect(page).toHaveURL(/\/id$/);
});
