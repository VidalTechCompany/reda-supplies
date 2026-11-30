import { test, expect } from "@playwright/test";

test.describe("public website", () => {
  test("homepage renders the brand headline and primary calls to action", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Growing better farms");
    await expect(page.getByRole("link", { name: /explore products/i })).toBeVisible();
  });

  test("navigation reaches the main sections", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Products" }).first().click();
    await expect(page).toHaveURL(/\/products/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Shop seedlings");
  });

  test("catalogue search filters products", async ({ page }) => {
    await page.goto("/products");
    await page.getByRole("textbox", { name: "Search seedlings" }).fill("avocado");
    await expect(page.locator("main")).toContainText("avocado");
  });

  test("product detail page shows an enquiry form", async ({ page }) => {
    await page.goto("/products");
    await page.locator("a[href^='/products/']").first().click();
    await expect(page).toHaveURL(/\/products\//);
    await expect(page.getByRole("heading", { name: /enquire about this product/i })).toBeVisible();
  });

  test("enquiry form validates required fields", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: /send enquiry/i }).click();
    await expect(page.getByText("Please enter your full name")).toBeVisible();
  });

  test("pages do not overflow horizontally on small screens", async ({ page }) => {
    for (const path of ["/", "/products", "/contact", "/news", "/gallery", "/services", "/quote"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} should not scroll horizontally`).toBeLessThanOrEqual(1);
    }
  });
});