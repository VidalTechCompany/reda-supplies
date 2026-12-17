import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { autoMap, BUSINESS_COLUMNS, parseWorkbook } from "@/lib/master/import/parse";

const CSV_PATH = path.resolve(__dirname, "../../scripts/data/Item Master.csv");

describe("Item Master import parsing", () => {
  const buffer = readFileSync(CSV_PATH);
  const sheets = parseWorkbook(buffer, "csv");
  const sheet = sheets[0];

  it("detects a single worksheet with 516 data rows", () => {
    expect(sheets).toHaveLength(1);
    expect(sheet.rows).toHaveLength(516);
  });

  it("ignores export-only columns (Unnamed: 0, VIEW)", () => {
    const lower = sheet.headers.map((h) => h.toLowerCase());
    expect(lower).not.toContain("unnamed: 0");
    expect(lower).not.toContain("view");
    expect(lower).not.toContain("actions");
  });

  it("recognises all 14 business columns and auto-maps them", () => {
    for (const col of BUSINESS_COLUMNS) {
      expect(sheet.headers).toContain(col);
    }
    const mapping = autoMap(sheet.headers);
    for (const col of BUSINESS_COLUMNS) {
      expect(mapping[col]).toBe(col);
    }
  });

  it("preserves ItemNo as unique text", () => {
    const itemNos = sheet.rows.map((r) => r.ItemNo);
    expect(new Set(itemNos).size).toBe(516);
    expect(itemNos.every((no) => typeof no === "string" && no.length > 0)).toBe(true);
  });

  it("counts zero UnitsPerPack values (flagged for review)", () => {
    const zero = sheet.rows.filter((r) => r.UnitsPerPack.trim() === "0").length;
    expect(zero).toBe(426);
  });

  it("finds only PCs and WHOLE UOM values", () => {
    const uoms = new Set(sheet.rows.map((r) => r.UOM));
    expect(uoms).toEqual(new Set(["PCs", "WHOLE"]));
  });

  it("keeps TradePrice as reference codes, not numbers", () => {
    const codes = new Set(sheet.rows.map((r) => r.TradePrice));
    expect(codes.has("S004")).toBe(true);
    expect([...codes].every((c) => /^S\d+$/.test(c))).toBe(true);
  });

  it("classifies 505 StockItem and 11 Service rows", () => {
    const stock = sheet.rows.filter((r) => r.ItemType === "StockItem").length;
    const service = sheet.rows.filter((r) => r.ItemType === "Service").length;
    expect(stock).toBe(505);
    expect(service).toBe(11);
  });
});