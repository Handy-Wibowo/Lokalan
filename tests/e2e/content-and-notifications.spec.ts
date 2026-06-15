import { expect, test } from "@playwright/test";
import { login, waitForHydration } from "./helpers";

test("published articles are bilingual while drafts stay private", async ({ page }) => {
  await page.goto("/id/articles");
  await waitForHydration(page);
  await expect(page.getByRole("heading", { name: "Mengapa Cerita Produk Lokal Penting" })).toBeVisible();
  await expect(page.getByText("Rancangan Pameran Kerajinan Digital")).toHaveCount(0);

  await page.getByRole("link", { name: "Mengapa Cerita Produk Lokal Penting" }).click();
  await expect(page).toHaveURL(/\/id\/articles\/why-local-product-stories-matter$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mengapa Cerita Produk Lokal Penting",
  );

  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/articles\/why-local-product-stories-matter$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Why Local Product Stories Matter",
  );

  await page.goto("/en/articles/digital-craft-exhibition-draft");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("not found");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByText("This draft must not appear on public pages.")).toHaveCount(0);
});

test("public metadata uses the active locale and local images", async ({ page }) => {
  const checks = [
    {
      path: "/id",
      title: "Lokalan",
      description: "Temukan kerajinan autentik",
      locale: "id_ID",
    },
    {
      path: "/en/products",
      title: "Handicraft Catalog | Lokalan",
      description: "Discover Indonesian handicrafts",
      locale: "en_US",
    },
    {
      path: "/en/products/batik-parang-klasik",
      title: "Classic Parang Batik | Lokalan",
      description: "Hand-drawn batik cloth",
      locale: "en_US",
    },
    {
      path: "/id/categories/batik",
      title: "Batik | Lokalan",
      description: "Kain dan produk batik",
      locale: "id_ID",
    },
    {
      path: "/en/artisans/rupa-rasa-craft",
      title: "Rupa Rasa Craft | Lokalan",
      description: "A family studio",
      locale: "en_US",
    },
    {
      path: "/id/articles",
      title: "Cerita Budaya | Lokalan",
      description: "Artikel bilingual",
      locale: "id_ID",
    },
    {
      path: "/en/articles/guide-to-buying-authentic-handicrafts",
      title: "Guide to Buying Authentic Handicrafts | Lokalan",
      description: "Check materials",
      locale: "en_US",
    },
  ];

  for (const check of checks) {
    await page.goto(check.path);
    await waitForHydration(page);
    await expect(page).toHaveTitle(check.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      new RegExp(check.description),
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      check.locale,
    );
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toMatch(/^http:\/\/127\.0\.0\.1:(3010|3001)\/assets\//);
  }
});

test("notifications are derived from and isolated to the signed-in role", async ({ page }) => {
  const roles = [
    {
      email: "buyer@example.com",
      role: "BUYER",
      ownPrefix: "buyer-",
      forbiddenPrefixes: ["seller-", "admin-"],
    },
    {
      email: "seller@example.com",
      role: "SELLER",
      ownPrefix: "seller-",
      forbiddenPrefixes: ["buyer-", "admin-"],
    },
    {
      email: "admin@example.com",
      role: "ADMIN",
      ownPrefix: "admin-",
      forbiddenPrefixes: ["buyer-", "seller-"],
    },
  ];

  for (const role of roles) {
    await login(page, role.email);
    const notificationLink = page.getByTestId("notification-link");
    await expect(notificationLink).toHaveAttribute(
      "aria-label",
      new RegExp(`Notifikasi: [1-9]`),
    );
    await notificationLink.click();
    await expect(page).toHaveURL(/\/id\/notifications$/);
    await expect(page.getByText(`Role: ${role.role}`, { exact: true })).toBeVisible();

    const ownItems = page.locator(`[data-notification-id^="${role.ownPrefix}"]`);
    await expect(ownItems.first()).toBeVisible();
    for (const prefix of role.forbiddenPrefixes) {
      await expect(page.locator(`[data-notification-id^="${prefix}"]`)).toHaveCount(0);
    }
  }
});
