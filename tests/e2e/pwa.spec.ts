import { test, expect } from "@playwright/test";

test.describe("installable PWA", () => {
  test("serves a valid web app manifest", async ({ request }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBeTruthy();
    const manifest = await response.json();
    expect(manifest.name).toBe("Reda Supplies");
    expect(manifest.short_name).toBe("REDA");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  });

  test("serves the service worker with the correct headers", async ({ request }) => {
    const response = await request.get("/sw.js");
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["service-worker-allowed"]).toBe("/");
    const body = await response.text();
    expect(body).toContain("addEventListener");
  });

  test("provides the required icon sizes", async ({ request }) => {
    for (const icon of [
      "/icons/icon-192.png",
      "/icons/icon-512.png",
      "/icons/maskable-192.png",
      "/icons/maskable-512.png",
      "/icons/apple-touch-icon.png",
    ]) {
      const response = await request.get(icon);
      expect(response.ok(), `${icon} should exist`).toBeTruthy();
      expect(response.headers()["content-type"]).toContain("image");
    }
  });

  test("declares the brand theme colour and standalone metadata", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#193B18");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });

  test("shows a branded offline fallback when the network is unavailable", async ({ page, context }) => {
    await page.goto("/");
    await context.setOffline(true);
    await page.goto("/offline");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("offline");
    await context.setOffline(false);
  });
});