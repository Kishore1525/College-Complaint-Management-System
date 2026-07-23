import { z } from "zod";

export const createComplaintSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),

  category: z.enum([
    "hostel",
    "academics",
    "canteen",
    "infrastructure",
    "other",
  ]),
});

export const updateComplaintStatusSchema = z.object({
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  adminNotes: z.string().optional(),
});
