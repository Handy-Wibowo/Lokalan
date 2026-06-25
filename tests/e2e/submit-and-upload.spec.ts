import { unlink } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { login, waitForHydration } from "./helpers";

const prisma = new PrismaClient();
const productNameId = "Vas Uji Upload Lokalan";
let createdProductId = "";
let createdImageUrl = "";
let stockProductId = "";
let originalStock = 0;

test.describe.serial("submit reliability and local product uploads", () => {
  test.afterAll(async () => {
    if (createdProductId) {
      await prisma.product.deleteMany({ where: { id: createdProductId } });
    }
    if (createdImageUrl.startsWith("/uploads/products/")) {
      try {
        await unlink(
          path.join(
            process.cwd(),
            "public",
            createdImageUrl.replace(/^\//, ""),
          ),
        );
      } catch {
        // A failed assertion may leave no uploaded file to remove.
      }
    }
    if (stockProductId) {
      await prisma.product.updateMany({
        where: { id: stockProductId },
        data: { stock: originalStock },
      });
    }
    await prisma.$disconnect();
  });

  test("seller receives validation feedback and uploads a real local photo", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await login(page, "seller@example.com");
    await page.goto("/id/seller/products/new");
    await waitForHydration(page);

    await page.getByLabel("Nama Produk (ID)").fill(productNameId);
    await page.getByLabel("Product Name (EN)").fill("Lokalan Upload Test Vase");
    await page
      .getByLabel("Deskripsi (ID)")
      .fill("Vas lokal untuk menguji penyimpanan foto produk.");
    await page
      .getByLabel("Description (EN)")
      .fill("A local vase used to verify product photo storage.");
    await page.getByLabel("Material (ID)").fill("Tanah liat");
    await page.getByLabel("Material (EN)").fill("Clay");
    await page.getByLabel("Size").fill("18 cm");
    await page.getByLabel("Origin Region").fill("Kasongan");
    await page
      .getByLabel("Cerita Budaya (ID)")
      .fill("Dibuat dengan teknik gerabah yang diwariskan di Kasongan.");
    await page
      .getByLabel("Cultural Story (EN)")
      .fill("Made with pottery techniques passed down in Kasongan.");

    const photoInput = page.locator('input[name="imageFile"]');
    await photoInput.setInputFiles({
      name: "bukan-foto.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("not an image"),
    });
    await page.getByRole("button", { name: "Simpan Produk" }).click();
    await expect(
      page.getByText("Gunakan foto JPEG, PNG, atau WebP yang valid."),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/id\/seller\/products\/new$/);

    await photoInput.setInputFiles({
      name: "terlalu-besar.png",
      mimeType: "image/png",
      buffer: Buffer.alloc(4 * 1024 * 1024 + 1),
    });
    await page.getByRole("button", { name: "Simpan Produk" }).click();
    await expect(page.getByText("Ukuran foto maksimal 4 MB.")).toBeVisible();

    await photoInput.setInputFiles("public/assets/ceramic.png");
    await page.locator("form").evaluate((form) => {
      (form as HTMLFormElement).noValidate = true;
    });
    await page.getByLabel("Deskripsi (ID)").fill("Pendek");
    await page.getByRole("button", { name: "Simpan Produk" }).click();
    await expect(page.getByText("Isi minimal 10 karakter.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tambah Produk" })).toBeVisible();

    await page
      .getByLabel("Deskripsi (ID)")
      .fill("Vas lokal untuk menguji penyimpanan foto produk.");
    await photoInput.setInputFiles("public/assets/ceramic.png");
    await page.getByRole("button", { name: "Simpan Produk" }).click();
    await expect(page).toHaveURL(/\/id\/seller\/products$/, {
      timeout: 20_000,
    });

    const createdProduct = await prisma.product.findFirst({
      where: { nameId: productNameId },
      include: { images: true },
    });
    createdProductId = createdProduct?.id ?? "";
    createdImageUrl = createdProduct?.images[0]?.url ?? "";
    expect(createdProduct?.verificationStatus).toBe("PENDING");
    expect(createdImageUrl).toMatch(/^\/uploads\/products\/.+\.(png|jpg|webp)$/);

    const imageResponse = await page.request.get(createdImageUrl);
    expect(imageResponse.status()).toBe(200);
    expect(imageResponse.headers()["content-type"]).toContain("image/png");

    await page.goto(`/id/seller/products/${createdProductId}/edit`);
    await waitForHydration(page);
    await page.getByLabel("Stock").fill("7");
    await page.getByRole("button", { name: "Simpan Produk" }).click();
    await expect(page).toHaveURL(/\/id\/seller\/products$/, {
      timeout: 20_000,
    });

    const editedProduct = await prisma.product.findUnique({
      where: { id: createdProductId },
      include: { images: true },
    });
    expect(editedProduct?.stock).toBe(7);
    expect(editedProduct?.images[0]?.url).toBe(createdImageUrl);
  });

  test("checkout keeps the cart when stock changes before submit", async ({ page }) => {
    await login(page, "buyer@example.com");
    await page.goto("/id/products/cangkir-keramik-gerabah");
    await waitForHydration(page);
    await page.getByRole("button", { name: "Tambah ke Keranjang" }).click();
    await expect(page).toHaveURL(/\/id\/cart$/);

    const product = await prisma.product.findUnique({
      where: { slug: "cangkir-keramik-gerabah" },
    });
    stockProductId = product?.id ?? "";
    originalStock = product?.stock ?? 0;
    await prisma.product.update({
      where: { id: stockProductId },
      data: { stock: 0 },
    });

    const orderCountBefore = await prisma.order.count();
    await page.getByRole("link", { name: "Checkout" }).click();
    await page.getByLabel("Telepon").fill("081234567890");
    await page.getByLabel("Alamat Pengiriman").fill("Jl. Uji Stok Lokalan No. 7");
    await page.getByLabel("Kota/Kabupaten").fill("Bandung");
    await page.getByLabel("Provinsi").fill("Jawa Barat");
    await page.getByLabel("Kode pos").fill("40111");
    await page.getByRole("button", { name: "Buat Pesanan Mock" }).click();

    await expect(
      page.getByText(
        "Stok salah satu produk tidak lagi mencukupi. Periksa kembali keranjang Anda.",
      ),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/id\/checkout$/);
    expect(await prisma.order.count()).toBe(orderCountBefore);
    expect(await prisma.cartItem.count()).toBeGreaterThan(0);
  });
});
