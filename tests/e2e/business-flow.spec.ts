import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { login, waitForHydration } from "./helpers";

const prisma = new PrismaClient();
const reviewComment = "Ulasan otomatis untuk memastikan alur moderasi Lokalan berjalan baik.";
const refundReason = "Pengajuan refund mock otomatis untuk memeriksa alur administrasi.";
const trackingNumber = "LOKAL-E2E-3010";
let orderId = "";
let reviewId = "";
let refundId = "";

test.describe.serial("critical mock commerce flow", () => {
  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test("buyer checks out and seller completes the order", async ({ page }) => {
    await login(page, "buyer@example.com");
    await page.goto("/id/products/cangkir-keramik-gerabah");
    await waitForHydration(page);
    await page.getByRole("button", { name: "Tambah ke Keranjang" }).click();
    await expect(page).toHaveURL(/\/id\/cart$/);
    await page.getByRole("link", { name: "Checkout" }).click();

    await page.getByLabel("Telepon").fill("081234567890");
    await page.getByLabel("Alamat Pengiriman").fill("Jl. Pengujian Lokalan No. 3");
    await page.getByLabel("Kota/Kabupaten").fill("Bandung");
    await page.getByLabel("Provinsi").fill("Jawa Barat");
    await page.getByLabel("Kode pos").fill("40111");
    await page.getByLabel("Voucher/Promo").fill("LOKAL10");
    await page.getByRole("button", { name: "Buat Pesanan Mock" }).click();
    await expect(page).toHaveURL(/\/id\/orders\/[^/]+$/);

    orderId = new URL(page.url()).pathname.split("/").at(-1) ?? "";
    expect(orderId).not.toBe("");
    const createdOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { transaction: true, commission: true, statusHistory: true },
    });
    expect(createdOrder?.status).toBe("PAID");
    expect(createdOrder?.transaction?.status).toBe("PAID");
    expect(createdOrder?.commission?.amount).toBeGreaterThan(0);
    expect(createdOrder?.statusHistory).toHaveLength(2);
    expect(createdOrder?.shippingScope).toBe("DOMESTIC");
    expect(createdOrder?.shippingRegion).toBe("Jawa Barat");
    expect(createdOrder?.shippingPostalCode).toBe("40111");
    expect(createdOrder?.shippingFee).toBe(25000);

    await login(page, "seller@example.com");
    await page.goto("/id/seller/orders");
    await waitForHydration(page);
    let orderCard = page.locator(`[data-order-id="${orderId}"]`);
    await expect(orderCard).toBeVisible();
    await orderCard.getByRole("combobox").selectOption("PROCESSING");
    await orderCard.getByRole("button", { name: "Simpan" }).click();
    await expect.poll(async () => {
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      return order?.status;
    }).toBe("PROCESSING");

    orderCard = page.locator(`[data-order-id="${orderId}"]`);
    await expect(orderCard.getByRole("combobox")).toContainText("SHIPPED");
    await orderCard.getByRole("combobox").selectOption("SHIPPED");
    await orderCard.getByLabel("Nomor resi mock").fill(trackingNumber);
    await orderCard.getByRole("button", { name: "Simpan" }).click();
    await expect.poll(async () => {
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      return order?.status;
    }).toBe("SHIPPED");

    orderCard = page.locator(`[data-order-id="${orderId}"]`);
    await expect(orderCard.getByRole("combobox")).toContainText("COMPLETED");
    await orderCard.getByRole("combobox").selectOption("COMPLETED");
    await orderCard.getByRole("button", { name: "Simpan" }).click();
    await expect.poll(async () => {
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      return order?.status;
    }).toBe("COMPLETED");

    const completedOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { statusHistory: true },
    });
    expect(completedOrder?.trackingNumber).toBe(trackingNumber);
    expect(completedOrder?.statusHistory.map((entry) => entry.toStatus)).toEqual([
      "WAITING_PAYMENT",
      "PAID",
      "PROCESSING",
      "SHIPPED",
      "COMPLETED",
    ]);
  });

  test("buyer submits a review and mock refund", async ({ page }) => {
    expect(orderId).not.toBe("");
    await login(page, "buyer@example.com");
    await page.goto(`/id/orders/${orderId}`);
    await waitForHydration(page);
    await page.getByLabel("Ceritakan pengalaman Anda dengan produk ini.").fill(reviewComment);
    await page.getByRole("button", { name: "Kirim Ulasan" }).click();
    await expect.poll(async () => prisma.review.count({ where: { orderId, comment: reviewComment } })).toBe(1);

    await page.goto(`/id/orders/${orderId}`);
    await waitForHydration(page);
    await page.getByLabel("Jelaskan alasan pengajuan secara lengkap.").fill(refundReason);
    await page.getByRole("button", { name: "Ajukan Refund Mock" }).click();
    await expect.poll(async () => prisma.refundRequest.count({ where: { orderId, reason: refundReason } })).toBe(1);

    const pendingReview = await prisma.review.findFirst({ where: { orderId, comment: reviewComment } });
    const openRefund = await prisma.refundRequest.findFirst({ where: { orderId, reason: refundReason } });
    expect(pendingReview?.moderationStatus).toBe("PENDING");
    expect(openRefund?.status).toBe("OPEN");
    reviewId = pendingReview?.id ?? "";
    refundId = openRefund?.id ?? "";
  });

  test("admin approves the review and resolves the mock refund", async ({ page }) => {
    expect(reviewId).not.toBe("");
    expect(refundId).not.toBe("");
    await login(page, "admin@example.com");
    await page.goto("/id/admin/reviews");
    await waitForHydration(page);
    const reviewCard = page.locator(`[data-review-id="${reviewId}"]`);
    await reviewCard.getByRole("combobox").selectOption("APPROVED");
    await reviewCard.getByRole("button", { name: "Simpan" }).click();
    await expect.poll(async () => {
      const review = await prisma.review.findUnique({ where: { id: reviewId } });
      return review?.moderationStatus;
    }).toBe("APPROVED");

    await page.goto("/id/admin/refunds");
    await waitForHydration(page);
    let refundCard = page.locator(`[data-refund-id="${refundId}"]`);
    await refundCard.getByRole("combobox").selectOption("REVIEWING");
    await refundCard.getByLabel("Catatan Admin").fill("Pengajuan sedang ditinjau dalam simulasi.");
    await refundCard.getByRole("button", { name: "Simpan" }).click();
    await expect.poll(async () => {
      const refund = await prisma.refundRequest.findUnique({ where: { id: refundId } });
      return refund?.status;
    }).toBe("REVIEWING");

    await page.goto("/id/admin/refunds");
    await waitForHydration(page);
    refundCard = page.locator(`[data-refund-id="${refundId}"]`);
    await expect(refundCard.getByRole("combobox")).toContainText("Selesaikan mock");
    await refundCard.getByRole("combobox").selectOption("RESOLVED");
    await refundCard.getByLabel("Catatan Admin").fill("Refund mock diselesaikan untuk pengujian.");
    await refundCard.getByRole("button", { name: "Simpan" }).click();
    await expect.poll(async () => {
      const refund = await prisma.refundRequest.findUnique({ where: { id: refundId } });
      return refund?.status;
    }).toBe("RESOLVED");

    const finalReview = await prisma.review.findUnique({ where: { id: reviewId } });
    const finalRefund = await prisma.refundRequest.findUnique({ where: { id: refundId } });
    const finalOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { transaction: true, commission: true },
    });
    expect(finalReview?.moderationStatus).toBe("APPROVED");
    expect(finalRefund?.status).toBe("RESOLVED");
    expect(finalOrder?.transaction?.status).toBe("REFUNDED");
    expect(finalOrder?.commission?.amount).toBe(0);
  });
});
