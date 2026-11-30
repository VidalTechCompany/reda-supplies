import { describe, expect, it } from "vitest";
import { enquirySchema, productSchema, quoteSchema } from "@/lib/validation";

describe("enquirySchema", () => {
  const valid = {
    fullName: "Jane Wanjiku",
    phone: "+254 768 341 575",
    email: "",
    product: "Hass avocado",
    quantity: "100",
    location: "Nakuru",
    message: "Please share availability for 100 Hass avocado seedlings.",
    company: "",
  };

  it("accepts a complete enquiry", () => {
    expect(enquirySchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a short message", () => {
    const result = enquirySchema.safeParse({ ...valid, message: "hi" });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid phone number", () => {
    const result = enquirySchema.safeParse({ ...valid, phone: "abc" });
    expect(result.success).toBe(false);
  });

  it("rejects a filled honeypot", () => {
    const result = enquirySchema.safeParse({ ...valid, company: "spam" });
    expect(result.success).toBe(false);
  });
});

describe("quoteSchema", () => {
  it("requires county and products", () => {
    const result = quoteSchema.safeParse({
      fullName: "Jane",
      phone: "+254768341575",
      email: "",
      county: "",
      products: "",
      quantity: "",
      timeline: "",
      message: "",
      company: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("productSchema", () => {
  const base = {
    name: "Hass Avocado Seedling",
    slug: "hass-avocado-seedling",
    category: "fruit-trees",
    price: 250,
    oldPrice: "",
    shortDescription: "Grafted Hass avocado",
    description: "Premium grafted Hass avocado seedling.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 100,
    inStock: true,
    featured: true,
    bestseller: false,
    newArrival: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    status: "published",
  };

  it("accepts a valid product", () => {
    expect(productSchema.safeParse(base).success).toBe(true);
  });

  it("rejects an invalid slug", () => {
    expect(productSchema.safeParse({ ...base, slug: "Hass Avocado!" }).success).toBe(false);
  });

  it("rejects a negative price", () => {
    expect(productSchema.safeParse({ ...base, price: -1 }).success).toBe(false);
  });

  it("coerces numeric strings for price", () => {
    const result = productSchema.safeParse({ ...base, price: "250", stockQuantity: "100" });
    expect(result.success).toBe(true);
  });
});