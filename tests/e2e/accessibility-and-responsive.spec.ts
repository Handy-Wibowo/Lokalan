import { expect, test } from "@playwright/test";
import { expectNoSeriousA11yViolations, login, waitForHydration } from "./helpers";

test("public and role dashboards have no serious accessibility violations", async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto("/id");
  await expectNoSeriousA11yViolations(page);

  await page.goto("/en/products");
  await expectNoSeriousA11yViolations(page);

  await page.goto("/en/articles/why-local-product-stories-matter");
  await expectNoSeriousA11yViolations(page);

  await login(page, "buyer@example.com");
  await page.goto("/id/orders");
  await expectNoSeriousA11yViolations(page);
  await page.goto("/id/notifications");
  await expectNoSeriousA11yViolations(page);

  await login(page, "seller@example.com");
  await page.goto("/id/seller/dashboard");
  await expectNoSeriousA11yViolations(page);
  await page.goto("/id/seller/profile");
  await expectNoSeriousA11yViolations(page);
  await page.goto("/id/notifications");
  await expectNoSeriousA11yViolations(page);

  await login(page, "admin@example.com");
  await page.goto("/id/admin/dashboard");
  await expectNoSeriousA11yViolations(page);
  await page.goto("/id/notifications");
  await expectNoSeriousA11yViolations(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/id");
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectNoSeriousA11yViolations(page);
  await page.goto("/id/admin/dashboard");
  await expectNoSeriousA11yViolations(page);
});

test("key pages do not overflow the document at presentation viewports", async ({ page }) => {
  test.setTimeout(150_000);
  const viewports = [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto("/id");
    await waitForHydration(page);
    let dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);

    await page.goto("/id/articles/women-artisans-and-community-growth");
    await waitForHydration(page);
    dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  }

  await page.setViewportSize(viewports[0]);
  await login(page, "seller@example.com");
  await page.goto("/id/seller/reports?range=all&status=ALL");
  await waitForHydration(page);
  await expect(page.getByRole("navigation", { name: "Navigasi seller" })).toBeVisible();
  const sellerDimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(sellerDimensions.scrollWidth).toBeLessThanOrEqual(sellerDimensions.clientWidth);

  await login(page, "admin@example.com");
  await page.goto("/id/admin/dashboard?range=all&status=ALL");
  await waitForHydration(page);
  await expect(page.getByRole("navigation", { name: "Navigasi admin" })).toBeVisible();
  const adminDimensions = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(adminDimensions.scrollWidth).toBeLessThanOrEqual(adminDimensions.clientWidth);
});
