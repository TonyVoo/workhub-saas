import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional(),
});

export type CreateProjectInput = z.infer<
  typeof createProjectSchema
>;