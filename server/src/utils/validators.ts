import { z } from "zod/v4";

export const createReleaseSchema = z.object({
  name: z.string().min(1, "Name is required"),
  dueDate: z.string().min(1, "Due date is required"),
  additionalInfo: z.string().optional(),
});

export const updateReleaseSchema = z.object({
  additionalInfo: z.string(),
});

export const toggleStepSchema = z.object({
  completed: z.boolean(),
});
