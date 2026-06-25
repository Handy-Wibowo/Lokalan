import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const baseUrl = process.env.LOKALAN_URL ?? "http://127.0.0.1:3010";
const outputDir = path.join(process.cwd(), "docs", "stitch-reference", "screenshots");
const demoPassword = "Password123!";

const browserCandidates = [
  process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].filter(Boolean);

async function findBrowser() {
  for (const candidate of browserCandidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      // Continue to the next installed browser candidate.
    }
  }

  return undefined;
}

async function settle(page) {
  await page.locator('html[data-hydrated="true"]').waitFor({ state: "attached" });
  await page.evaluate(async () => {
    const visibleImages = Array.from(document.images).filter((image) => {
      const rect = image.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    });

    await Promise.all(
      visibleImages.map((image) =>
        image.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            }),
      ),
    );
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}

async function login(page, email) {
  await page.goto(`${baseUrl}/id/login`, { waitUntil: "domcontentloaded" });
  await settle(page);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(demoPassword);
  await page.getByRole("button", { name: "Masuk" }).click();
  await page.waitForURL(/\/id$/);
}

async function capture(browser, {
  fileName,
  route,
  viewport,
  colorScheme = "light",
  email,
}) {
  const context = await browser.newContext({
    viewport,
    colorScheme,
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  });
  if (colorScheme === "dark") {
    await context.addCookies([
      {
        name: "lokalan-theme",
        value: "dark",
        url: baseUrl,
      },
    ]);
  }
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);

  if (email) {
    await login(page, email);
  }

  await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded" });
  await settle(page);
  await page.screenshot({
    path: path.join(outputDir, fileName),
    fullPage: false,
  });
  await context.close();
  console.log(`Captured ${fileName}`);
}

await mkdir(outputDir, { recursive: true });

const executablePath = await findBrowser();
const browser = await chromium.launch({
  headless: true,
  executablePath,
});

try {
  const desktop = { width: 1440, height: 900 };
  const mobile = { width: 390, height: 844 };

  await capture(browser, {
    fileName: "01-home-desktop-light.png",
    route: "/id",
    viewport: desktop,
  });
  await capture(browser, {
    fileName: "02-home-desktop-dark.png",
    route: "/id",
    viewport: desktop,
    colorScheme: "dark",
  });
  await capture(browser, {
    fileName: "03-home-mobile-light.png",
    route: "/id",
    viewport: mobile,
  });
  await capture(browser, {
    fileName: "04-catalog-desktop-light.png",
    route: "/id/products",
    viewport: desktop,
  });
  await capture(browser, {
    fileName: "05-product-detail-desktop-light.png",
    route: "/id/products/batik-parang-klasik",
    viewport: desktop,
  });
  await capture(browser, {
    fileName: "06-buyer-orders-desktop-light.png",
    route: "/id/orders",
    viewport: desktop,
    email: "buyer@example.com",
  });
  await capture(browser, {
    fileName: "07-seller-dashboard-desktop-light.png",
    route: "/id/seller/dashboard",
    viewport: desktop,
    email: "seller@example.com",
  });
  await capture(browser, {
    fileName: "08-admin-dashboard-desktop-light.png",
    route: "/id/admin/dashboard",
    viewport: desktop,
    email: "admin@example.com",
  });
} finally {
  await browser.close();
}
