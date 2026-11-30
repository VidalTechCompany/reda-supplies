import { describe, expect, it } from "vitest";
import manifestFactory from "@/app/manifest";

const manifest = manifestFactory();

describe("web app manifest", () => {
  it("uses the required Reda Supplies identity", () => {
    expect(manifest.name).toBe("Reda Supplies");
    expect(manifest.short_name).toBe("REDA");
    expect(manifest.start_url).toBe("/");
    expect(manifest.scope).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toBe("#193B18");
    expect(manifest.background_color).toBe("#F5F8F2");
  });

  it("provides 192px and 512px icons plus maskable variants", () => {
    const icons = manifest.icons ?? [];
    const sizes = icons.map((icon) => icon.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);
  });

  it("declares shortcuts that point at real routes", () => {
    const urls = (manifest.shortcuts ?? []).map((shortcut) => shortcut.url);
    expect(urls).toEqual(expect.arrayContaining(["/", "/products", "/news", "/contact"]));
  });
});