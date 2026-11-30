import { z } from "zod";

const phonePattern = /^[+()\d\s-]{7,20}$/;

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(phonePattern, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]).optional(),
  product: z.string().trim().max(160).optional(),
  quantity: z.string().trim().max(40).optional(),
  location: z.string().trim().min(2, "Tell us your town or county").max(120),
  message: z.string().trim().min(10, "Please add a little more detail (10+ characters)").max(2000),
  company: z.string().max(0).optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const quoteSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(phonePattern, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]).optional(),
  county: z.string().trim().min(2, "Select or enter your county").max(80),
  products: z.string().trim().min(2, "Tell us which seedlings you need").max(500),
  quantity: z.string().trim().max(40).optional(),
  timeline: z.string().trim().max(80).optional(),
  message: z.string().trim().max(2000).optional(),
  company: z.string().max(0).optional(),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

export const quotationItemSchema = z.object({
  id: z.string().uuid("Invalid product identifier"),
  variant: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(1_000_000),
});

export type QuotationItemInput = z.infer<typeof quotationItemSchema>;

export const quotationSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(phonePattern, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]).optional(),
  location: z.string().trim().min(2, "Enter your town or county").max(120),
  instructions: z.string().trim().max(2000).optional(),
  items: z.array(quotationItemSchema).min(1, "Your cart is empty").max(100),
  token: z.string().uuid("Invalid submission token"),
  company: z.string().max(0).optional(),
});

export type QuotationInput = z.infer<typeof quotationSchema>;

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Product name is required").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  category: z.enum([
    "fruit-trees",
    "ornamental-trees",
    "indigenous-trees",
    "hedge-plants",
    "indoor-plants",
    "herbs",
    "vegetable-seedlings",
    "flower-seedlings",
  ]),
  price: z.coerce.number().min(0, "Price must be zero or more").max(1_000_000),
  oldPrice: z.union([z.literal(""), z.coerce.number().min(0)]).optional(),
  shortDescription: z.string().trim().max(240).optional(),
  description: z.string().trim().max(6000).optional(),
  image: z.string().trim().min(1, "A cover image is required"),
  images: z.array(z.string().trim()).max(8).optional(),
  height: z.string().trim().max(40).optional(),
  potSize: z.string().trim().max(40).optional(),
  stockQuantity: z.coerce.number().int().min(0).max(1_000_000),
  inStock: z.boolean(),
  featured: z.boolean(),
  bestseller: z.boolean(),
  newArrival: z.boolean(),
  careLevel: z.enum(["easy", "moderate", "advanced"]),
  sunlight: z.string().trim().max(60).optional(),
  watering: z.string().trim().max(60).optional(),
  status: z.enum(["draft", "published"]),
});

export type ProductInput = z.infer<typeof productSchema>;

export const articleSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Title is required").max(180),
  slug: z
    .string()
    .trim()
    .min(3, "Slug is required")
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  excerpt: z.string().trim().max(300).optional(),
  content: z.string().trim().min(20, "Add some article content").max(20000),
  coverImage: z.string().trim().min(1, "A featured image is required"),
  author: z.string().trim().max(120).optional(),
  tags: z.string().trim().max(200).optional(),
  status: z.enum(["draft", "published"]),
});

export type ArticleInput = z.infer<typeof articleSchema>;

export const enquiryStatusSchema = z.enum(["new", "contacted", "quoted", "won", "closed"]);

export type ActionState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Record<string, string[] | undefined>;
  reference?: string;
};

export const IDLE_STATE: ActionState = { status: "idle", message: "" };

export function flattenErrors(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    result[key] = [...(result[key] ?? []), issue.message];
  }
  return result;
}