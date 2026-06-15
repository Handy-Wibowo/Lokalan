import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { login, waitForHydration } from "./helpers";

const prisma = new PrismaClient();

test.describe.serial("seller profile and demo analytics", () => {
  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test("seller profile edit keeps the slug and requires admin reverification", async ({
    page,
  }) => {
    const sellerBefore = await prisma.seller.findFirstOrThrow({
      where: { user: { email: "seller@example.com" } },
    });
    const updatedStoreName = "Rupa Rasa Craft Demo";

    await login(page, "seller@example.com");
    await page.goto("/id/seller/profile");
    await waitForHydration(page);
    await page.getByLabel("Nama Toko").fill(updatedStoreName);
    await page.getByRole("button", { name: "Simpan Profil" }).click();
    await expect(page.getByRole("status")).toContainText(
      "menunggu verifikasi ulang admin",
    );

    await expect.poll(async () => {
      const seller = await prisma.seller.findUnique({
        where: { id: sellerBefore.id },
      });
      return {
        name: seller?.storeName,
        slug: seller?.slug,
        status: seller?.verificationStatus,
      };
    }).toEqual({
      name: updatedStoreName,
      slug: sellerBefore.slug,
      status: "PENDING",
    });

    await login(page, "admin@example.com");
    await page.goto("/id/admin/sellers");
    await waitForHydration(page);
    const sellerCard = page.locator(`[data-seller-id="${sellerBefore.id}"]`);
    await expect(sellerCard.getByText(updatedStoreName, { exact: true })).toBeVisible();
    await sellerCard.getByRole("combobox").selectOption("APPROVED");
    await sellerCard.getByPlaceholder("Notes").fill("Profil demo disetujui ulang.");
    await sellerCard.getByRole("button", { name: "Simpan" }).click();

    await expect.poll(async () => {
      const seller = await prisma.seller.findUnique({
        where: { id: sellerBefore.id },
      });
      return seller?.verificationStatus;
    }).toBe("APPROVED");
  });

  test("analytics filters are reflected in metrics and preserved by language switch", async ({
    page,
  }) => {
    const seller = await prisma.seller.findFirstOrThrow({
      where: { user: { email: "seller@example.com" } },
    });
    const sellerRefunds = await prisma.order.findMany({
      where: {
        sellerId: seller.id,
        status: "COMPLETED",
        transaction: { is: { status: "REFUNDED" } },
      },
      include: { transaction: true },
    });
    const sellerRefundAmount = sellerRefunds.reduce(
      (total, order) => total + (order.transaction?.amount ?? 0),
      0,
    );

    await login(page, "seller@example.com");
    await page.goto("/id/seller/reports?range=all&status=COMPLETED");
    await waitForHydration(page);

    const sellerRefundCard = page.getByText("Refund Mock", { exact: true }).locator("..");
    await expect(sellerRefundCard).toContainText(String(sellerRefunds.length));
    await expect(sellerRefundCard).toContainText(
      sellerRefundAmount.toLocaleString("id-ID"),
    );

    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(
      /\/en\/seller\/reports\?range=all&status=COMPLETED$/,
    );
    await expect(page.getByText("Mock Gross Sales", { exact: true })).toBeVisible();

    await login(page, "admin@example.com", "en");
    await page.goto("/en/admin/dashboard?range=30d&status=SHIPPED");
    await waitForHydration(page);
    const filteredOrdersCard = page
      .getByText("Filtered Orders", { exact: true })
      .locator("..");
    await expect(filteredOrdersCard).toContainText("1");

    await page.getByLabel("Period").selectOption("all");
    await page.getByLabel("Order Status").selectOption("ALL");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page).toHaveURL(/\/en\/admin\/dashboard\?range=all&status=ALL$/);
    const totalRefunds = await prisma.transaction.count({
      where: { status: "REFUNDED" },
    });
    const adminRefundCard = page.getByText("Mock Refunds", { exact: true }).locator("..");
    await expect(adminRefundCard).toContainText(String(totalRefunds));
  });
});
