import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { login, waitForHydration } from "./helpers";

const prisma = new PrismaClient();

test.afterAll(async () => {
  await prisma.$disconnect();
});

test("theme defaults to light and persists across reload and locale changes", async ({
  page,
}) => {
  await page.goto("/id/products?q=batik");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(async () =>
      page.evaluate(() => document.cookie.includes("lokalan-theme=dark")),
    )
    .toBe(true);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/products\?q=batik$/);
  await waitForHydration(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("currency follows locale while stored prices remain IDR", async ({ page }) => {
  await page.goto("/id/products/souvenir-kayu-pulau-dewata");
  await expect(page.getByText(/Rp\s*175\.000/)).toBeVisible();

  await page.goto("/en/products/souvenir-kayu-pulau-dewata");
  await expect(page.getByText("$10.00", { exact: true })).toBeVisible();

  await login(page, "seller@example.com", "en");
  await page.goto("/en/seller/dashboard?range=all&status=ALL");
  await waitForHydration(page);
  await expect(page.getByText(/\$\d+\.\d{2}/).first()).toBeVisible();

  await login(page, "admin@example.com", "en");
  await page.goto("/en/admin/commissions");
  await waitForHydration(page);
  await expect(page.getByText(/\$\d+\.\d{2}/).first()).toBeVisible();
});

test("international checkout stores structured destination and fixed mock fees", async ({
  page,
}) => {
  await login(page, "buyer@example.com");
  await page.goto("/id/products/cangkir-keramik-gerabah");
  await waitForHydration(page);
  await page.getByRole("button", { name: "Tambah ke Keranjang" }).click();
  await page.getByRole("link", { name: "Checkout" }).click();

  await page.getByLabel("Luar negeri").check();
  await page.getByLabel("Telepon").fill("+6591234567");
  await page.getByLabel("Alamat Pengiriman").fill("10 Bayfront Avenue");
  await page.getByLabel("City", { exact: true }).fill("Singapore");
  await page.getByLabel("Negara bagian/Provinsi").fill("Central Region");
  await page.getByLabel("Kode pos").fill("018956");
  await page.getByLabel("Negara", { exact: true }).fill("Singapore");
  await page
    .getByLabel("Opsi Pengiriman")
    .selectOption("dhl-express-international-mock");
  await page.getByLabel("Metode Pembayaran").selectOption("mock-paypal");
  await page.getByRole("button", { name: "Buat Pesanan Mock" }).click();
  await expect(page).toHaveURL(/\/id\/orders\/[^/]+$/);

  const orderId = new URL(page.url()).pathname.split("/").at(-1) ?? "";
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { transaction: true, commission: true },
  });
  expect(order?.shippingScope).toBe("INTERNATIONAL");
  expect(order?.shippingCountry).toBe("Singapore");
  expect(order?.shippingRegion).toBe("Central Region");
  expect(order?.shippingPostalCode).toBe("018956");
  expect(order?.shippingOption).toBe("dhl-express-international-mock");
  expect(order?.shippingFee).toBe(650000);
  expect(order?.transaction?.paymentMethod).toBe("mock-paypal");
  expect(order?.commission?.amount).toBeGreaterThan(0);
});

test("checkout rejects mismatched options and ignores a posted shipping fee", async ({
  page,
}) => {
  await login(page, "buyer@example.com");
  await page.goto("/id/products/cangkir-keramik-gerabah");
  await waitForHydration(page);
  await page.getByRole("button", { name: "Tambah ke Keranjang" }).click();
  await page.getByRole("link", { name: "Checkout" }).click();

  await page.getByLabel("Telepon").fill("081234567890");
  await page.getByLabel("Alamat Pengiriman").fill("Jl. Validasi No. 7");
  await page.getByLabel("Kota/Kabupaten").fill("Bandung");
  await page.getByLabel("Provinsi").fill("Jawa Barat");
  await page.getByLabel("Kode pos").fill("40111");

  const countBefore = await prisma.order.count();
  const submit = page.getByRole("button", { name: "Buat Pesanan Mock" });
  async function expectRejected() {
    await submit.click();
    await expect(submit).toBeEnabled();
    await expect(
      page.getByText("Detail checkout tidak valid.", { exact: false }),
    ).toBeVisible();
    await expect.poll(() => prisma.order.count()).toBe(countBefore);
  }

  await page.evaluate(() => {
    const select = document.querySelector<HTMLSelectElement>(
      'select[name="shippingOption"]',
    );
    if (!select) return;
    const option = document.createElement("option");
    option.value = "dhl-express-international-mock";
    option.textContent = "Tampered";
    select.append(option);
    select.value = option.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expectRejected();

  await page.getByLabel("Opsi Pengiriman").selectOption("jne-regular-mock");
  await page.evaluate(() => {
    const country = document.querySelector<HTMLInputElement>(
      'input[name="shippingCountry"]',
    );
    if (country) country.value = "Singapore";
  });
  await expectRejected();

  await page.evaluate(() => {
    const country = document.querySelector<HTMLInputElement>(
      'input[name="shippingCountry"]',
    );
    if (country) country.value = "Indonesia";
    const select = document.querySelector<HTMLSelectElement>(
      'select[name="paymentMethod"]',
    );
    if (!select) return;
    const option = document.createElement("option");
    option.value = "mock-paypal";
    option.textContent = "Tampered";
    select.append(option);
    select.value = option.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expectRejected();

  await page.getByLabel("Metode Pembayaran").selectOption("mock-bank-transfer");
  await page.evaluate(() => {
    const scope = document.querySelector<HTMLInputElement>(
      'input[name="shippingScope"]:checked',
    );
    if (scope) scope.value = "INVALID";
  });
  await expectRejected();

  await page.reload();
  await waitForHydration(page);
  await page.getByLabel("Telepon").fill("081234567890");
  await page.getByLabel("Alamat Pengiriman").fill("Jl. Validasi No. 7");
  await page.getByLabel("Kota/Kabupaten").fill("Bandung");
  await page.getByLabel("Provinsi").fill("Jawa Barat");
  await page.getByLabel("Kode pos").fill("40111");
  await page.evaluate(() => {
    const select = document.querySelector<HTMLSelectElement>(
      'select[name="shippingOption"]',
    );
    const form = select?.closest("form");
    if (!form) return;
    const fee = document.createElement("input");
    fee.type = "hidden";
    fee.name = "shippingFee";
    fee.value = "1";
    form.append(fee);
  });
  await submit.click();
  await expect(page).toHaveURL(/\/id\/orders\/[^/]+$/);

  const orderId = new URL(page.url()).pathname.split("/").at(-1) ?? "";
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  expect(order?.shippingFee).toBe(25000);
});
