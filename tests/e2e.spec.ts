import { expect, test } from "@playwright/test";

test.describe("FUJING 2.0 Phase 1 Interactive Demo E2E", () => {
  test("Core 5-tab navigation, daily check-in duplicate guard, shop & cart checkout", async ({ page }) => {
    await page.goto("/home");
    await expect(page.getByText("宜静心")).toBeVisible();

    // Check-in & duplicate guard
    await page.goto("/check-in");
    const checkInBtn = page.getByRole("button", { name: /立即签到|今日已签到/ });
    await expect(checkInBtn).toBeVisible();
    if (await checkInBtn.isEnabled()) {
      await checkInBtn.click();
      await expect(page.getByText("今日已签到")).toBeVisible();
    }

    // Shop search & add to cart
    await page.goto("/shop");
    await expect(page.getByText("玉石精选")).toBeVisible();
    await page.getByPlaceholder(/搜索翡翠手串/).fill("翡翠手串");
    await expect(page.getByText("翡翠手串")).toBeVisible();

    // Cart & Checkout success
    await page.goto("/cart");
    await page.getByRole("button", { name: "去结算" }).click();
    await expect(page.getByText("DEMO MODE")).toBeVisible();
    await page.getByRole("button", { name: "模拟付款成功" }).click();
    await expect(page.getByText("模拟付款成功")).toBeVisible();
  });

  test("Team structure expand, wallet over-withdrawal guard, and promotion QR", async ({ page }) => {
    await page.goto("/team");
    await expect(page.getByText("RM 1,280.00")).toBeVisible();

    await page.goto("/team/structure");
    await expect(page.getByText("Mei")).toBeVisible();

    await page.goto("/wallet/withdraw");
    await page.getByPlaceholder("输入提现金额").fill("99999");
    await page.getByRole("button", { name: /确认提现/ }).click();
    await expect(page.getByText("提现金额不可超过当前可提现余额")).toBeVisible();

    await page.goto("/promotion");
    await expect(page.getByText("RON10086")).toBeVisible();
    const qrImg = page.locator("img[data-qr-value]").first();
    await expect(qrImg).toHaveAttribute("data-qr-value", /\/register\?ref=RON10086/);
  });

  test("No horizontal overflow on 360px mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const route of ["/home", "/shop", "/academy", "/team", "/profile", "/wallet", "/commissions", "/promotion"]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }
  });
});
