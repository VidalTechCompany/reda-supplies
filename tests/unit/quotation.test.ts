import { describe, expect, it } from "vitest";
import { quotationSchema } from "@/lib/validation";

const base = {
  fullName: "Jane Wanjiku",
  phone: "+254 768 341 575",
  email: "",
  location: "Nakuru",
  instructions: "Please deliver before the long rains.",
  items: [{ id: "11111111-1111-4111-8111-111111111111", variant: "6 inch", quantity: 50 }],
  token: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  company: "",
};

describe("quotationSchema", () => {
  it("accepts a valid quotation request", () => {
    expect(quotationSchema.safeParse(base).success).toBe(true);
  });

  it("rejects an empty cart", () => {
    expect(quotationSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });

  it("rejects a quantity below one", () => {
    const result = quotationSchema.safeParse({
      ...base,
      items: [{ ...base.items[0], quantity: 0 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid phone number", () => {
    expect(quotationSchema.safeParse({ ...base, phone: "abc" }).success).toBe(false);
  });

  it("rejects an invalid submission token", () => {
    expect(quotationSchema.safeParse({ ...base, token: "not-a-uuid" }).success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    expect(quotationSchema.safeParse({ ...base, company: "spam" }).success).toBe(false);
  });

  it("rejects a missing location", () => {
    expect(quotationSchema.safeParse({ ...base, location: "" }).success).toBe(false);
  });
});