import { z } from "zod";
import type { ActionState } from "@/lib/validation";

export const supportTicketSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,20}$/, "Enter a valid phone number"),
  category: z.string().trim().min(1, "Choose a category").max(80),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  description: z.string().trim().min(10, "Please add a little more detail (10+ characters)").max(2000),
});

export type SupportTicketInput = z.infer<typeof supportTicketSchema>;

export const complaintSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  description: z.string().trim().min(10, "Please add a little more detail (10+ characters)").max(2000),
});

export type ComplaintInput = z.infer<typeof complaintSchema>;

export const feedbackSchema = z.object({
  category: z.string().trim().min(1, "Choose a category").max(80),
  rating: z.preprocess(
    (value) => (value === "" || value == null ? null : Number(value)),
    z.number().int().min(1).max(5).nullable()
  ),
  productOrService: z.string().trim().max(160).nullable(),
  description: z.string().trim().max(2000).nullable(),
  suggestion: z.string().trim().max(2000).nullable(),
  isAnonymous: z.boolean(),
  email: z
    .union([z.literal(""), z.string().trim().email("Enter a valid email address")])
    .optional(),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

export const improvementSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  problemStatement: z.string().trim().min(1, "Problem statement is required").max(2000),
  proposedAction: z.string().trim().min(1, "Proposed action is required").max(2000),
});

export type ImprovementInput = z.infer<typeof improvementSchema>;

export type CustomerExperienceActionState = ActionState & {
  trackingToken?: string;
};
